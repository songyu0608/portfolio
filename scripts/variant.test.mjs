import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sites } from '../astro.config.mjs';
import { checkOutput, checkVariant } from './check-variant.mjs';
import {
  contactFixturePath,
  fixtureContact,
  readYaml,
} from './content-yaml.mjs';
import PrivacyReporter from '../tests/e2e/support/privacy-reporter.ts';
import { contactIntroPlaceholder } from '../src/lib/contact-variant.ts';

const contact = {
  variants: {
    assign: { email: { address: 'private-fixture@example.test' }, links: [] },
  },
  email: { address: 'synthetic@example.invalid' },
  links: [
    { id: 'github', url: 'https://github.com/synthetic-account/' },
    { id: 'linkedin', url: 'https://www.linkedin.com/in/example-test/' },
  ],
};

test('소개를 바꾸면 기본 표시를 상속하지 않는다', () => {
  const intro = { ja: 'test', en: 'test' };
  assert.equal(contactIntroPlaceholder(false), false);
  assert.equal(contactIntroPlaceholder(false, { intro }), true);
  assert.equal(contactIntroPlaceholder(true, { placeholder: false }), true);
  assert.equal(
    contactIntroPlaceholder(true, { intro, placeholder: false }),
    false,
  );
  assert.equal(
    contactIntroPlaceholder(false, { intro, placeholder: true }),
    true,
  );
});

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'variant-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const root = pathToFileURL(dir + '/');
  const write = (file, body) => writeFileSync(new URL(file, root), body);
  write('_headers', '/*\n  X-Robots-Tag: noindex\n');
  return { root, write };
}

test('어사인용은 다른 계정 링크와 누락된 links를 원본과 명령 데이터에서 모두 거부한다', (t) => {
  const { root, write } = fixture(t);
  const assign = contact.variants.assign;
  write('commands.json', JSON.stringify({ contact: assign }));
  checkOutput(root, contact, 'assign');
  for (const links of [
    [{ id: 'github', url: 'https://github.com/synthetic-other' }],
    [{ id: 'linkedin', url: 'https://www.linkedin.com/in/synthetic-other' }],
    undefined,
  ]) {
    const invalid = { ...assign, links };
    const input = { ...contact, variants: { assign: invalid } };
    assert.throws(() => checkOutput(root, input, 'assign'), {
      message: '[variant] Expected empty assign contact links',
    });
    write('commands.json', JSON.stringify({ contact: invalid }));
    assert.throws(() => checkOutput(root, contact, 'assign'), {
      message:
        '[assign] leak/header check failed\ncommands.json: expected empty contact links',
    });
  }
});

for (const variant of ['default', 'assign']) {
  test(`${variant} 메타데이터·JSON·sitemap·robots에서 반대쪽 메일과 호스트를 차단하고 값은 기록하지 않는다`, (t) => {
    const { root, write } = fixture(t);
    const contacts = {
      default: { email: contact.email, links: contact.links },
      assign: contact.variants.assign,
    };
    const other = variant === 'default' ? 'assign' : 'default';
    const email = contacts[other].email.address;
    const host = new URL(sites[other]).hostname;
    const commands = JSON.stringify({ contact: contacts[variant] });
    write('commands.json', commands);
    write(
      'index.html',
      `<a href="mailto:${contacts[variant].email.address}">${sites[variant]}</a>`,
    );
    checkOutput(root, contact, variant);
    for (const [file, source, kind] of [
      ['index.html', `<meta name="description" content="${email}">`, 'email'],
      [
        'index.html',
        `<meta property="og:description" content="${email.toUpperCase()}">`,
        'email',
      ],
      [
        'index.html',
        `<meta property="og:url" content="https://${host}/">`,
        other + ' site',
      ],
      [
        'commands.json',
        JSON.stringify({ contact: { links: [] }, text: email }),
        'email',
      ],
      ['sitemap.xml', `<loc>https://${host}/ja/</loc>`, other + ' site'],
      [
        'robots.txt',
        `Sitemap: https://${host.toUpperCase()}/sitemap.xml`,
        other + ' site',
      ],
    ]) {
      write(file, source);
      assert.throws(() => checkOutput(root, contact, variant), {
        message: `[${variant}] leak/header check failed\n${file}: forbidden ${kind}`,
      });
      write(file, file === 'commands.json' ? commands : '');
    }
  });
}

test('라이선스 출처는 유지하고 개인 프로필·저장소와 기본 사이트만 검출한다', (t) => {
  const { root, write } = fixture(t);
  const notice =
    'https://github.com/synthetic-account-other/icon https://linkedin.com/company/third-party';
  write('NOTICE.txt', notice);
  checkOutput(root, contact, 'assign');
  for (const [file, body, kind] of [
    ['NOTICE.txt', 'https://github.com/synthetic-account', 'github link'],
    ['card.html', 'https://GitHub.com/Synthetic-Account/repo', 'github link'],
    [
      'data.json',
      '"https:\\/\\/github.com\\/synthetic-account\\/repo"',
      'github link',
    ],
    ['link.svg', 'https://linkedin.com/in/example-test?x=1', 'linkedin link'],
    ['theme.css', 'https://www.github.com/synthetic-account/', 'github link'],
    ['url.xml', 'https://portfolio.songyu0608.workers.dev/', 'default site'],
    ['app.js', 'SYNTHETIC@EXAMPLE.INVALID', 'email'],
  ]) {
    write(file, body);
    assert.throws(
      () => checkOutput(root, contact, 'assign'),
      (error) => {
        assert.ok(error.message.includes(file + ': forbidden ' + kind));
        assert.ok(!error.message.toLowerCase().includes(body.toLowerCase()));
        return true;
      },
    );
    write(file, notice);
  }
  write('_headers', '/*\n  Other: value\n/assets/*\n  X-Robots-Tag: noindex\n');
  assert.throws(() => checkOutput(root, contact, 'assign'), /noindex/);
});

for (const variant of ['default', 'assign']) {
  test(
    variant +
      ' HTML 엔티티와 중첩 JSON의 금지값은 차단하고 다른 주소는 허용한다',
    (t) => {
      const { root, write } = fixture(t);
      const other = variant === 'default' ? 'assign' : 'default';
      const host = new URL(sites[other]).hostname;
      const email = (variant === 'default' ? contact.variants.assign : contact)
        .email.address;
      const check = () => checkOutput(root, contact, variant);
      write(
        'probe.html',
        [
          'other-' + email,
          'other+' + email,
          email + '.extra',
          email + '-other',
          'https://other-' + host,
          'https://other.' + host,
          'https://' + host + '.example.test',
          'https://github.com:443/synthetic-account-other/repo',
        ].join(' '),
      );
      check();

      for (const [source, kind] of [
        [
          '<meta name="description" content="' +
            email.replace('@', '&#64;') +
            '">',
          'email',
        ],
        [
          '<meta property="og:description" content="' +
            email.replace('@', '&amp;#x40;') +
            '">',
          'email',
        ],
        ['<a href="mailto:' + email.replace('@', '%40') + '">', 'email'],
        [
          '<meta property="og:url" content="https://' +
            host.replaceAll('.', '&#46;') +
            '/">',
          other + ' site',
        ],
        [
          'https://' + host.replaceAll('.', '&amp;#46;') + ':443/',
          other + ' site',
        ],
      ]) {
        write('probe.html', source);
        assert.throws(check, {
          message:
            '[' +
            variant +
            '] leak/header check failed\nprobe.html: forbidden ' +
            kind,
        });
      }
      write('probe.html', '');
      write(
        'probe.json',
        JSON.stringify({ values: [{ email }] }).replace('@', '\\u0040'),
      );
      assert.throws(check, {
        message:
          '[' +
          variant +
          '] leak/header check failed\nprobe.json: forbidden email',
      });
      write('probe.json', '{"email":"' + email);
      assert.throws(check, {
        message:
          '[' +
          variant +
          '] leak/header check failed\nprobe.json: invalid JSON',
      });
    },
  );
}

test('어사인용 개인 프로필은 포트·경로 표기와 무관하게 차단한다', (t) => {
  const { root, write } = fixture(t);
  for (const url of [
    'https://github.com:443/synthetic-account',
    'https://GitHub.COM.:443/other/../synthetic-account/repo',
    '//www.github.com:443/%73ynthetic-account?tab=repositories',
  ]) {
    write('probe.html', '<a href="' + url + '">profile</a>');
    assert.throws(() => checkOutput(root, contact, 'assign'), {
      message:
        '[assign] leak/header check failed\nprobe.html: forbidden github link',
    });
  }
});

test('잘못된 연락처 YAML 오류는 원문을 포함하지 않는다', (t) => {
  const { root, write } = fixture(t);
  write('contact.yaml', 'address: [' + contact.variants.assign.email.address);
  assert.throws(() => readYaml(new URL('contact.yaml', root)), {
    message: '[variant] Invalid content YAML',
  });
});

test('Playwright 실패 요약에는 테스트 위치와 상태만 남긴다', (t) => {
  const errors = t.mock.method(console, 'error', () => {});
  const reporter = new PrivacyReporter();
  const secret = contact.variants.assign.email.address;
  reporter.onTestEnd(
    {
      location: { file: 'tests/e2e/assign.chromium.spec.ts', line: 42 },
      parent: { project: () => ({ name: 'chromium' }) },
      title: secret,
    },
    { status: 'failed', errors: [{ message: secret }] },
  );
  assert.deepEqual(errors.mock.calls[0].arguments, [
    'chromium',
    'assign.chromium.spec.ts',
    42,
    'failed',
  ]);
});

test('CI 치환 후 정적 HTML과 JSON에서 원래 주소와 가상 주소를 모두 검사한다', (t) => {
  const { root, write } = fixture(t);
  mkdirSync(new URL('src/content/', root), { recursive: true });
  mkdirSync(new URL('dist/', root));
  write('dist/_headers', '/*\n  X-Robots-Tag: noindex\n');
  write('src/content/contact.yaml', JSON.stringify(contact));

  const script = new URL('./ci-contact-fixture.mjs', import.meta.url);
  const result = spawnSync(process.execPath, [fileURLToPath(script)], {
    cwd: root,
    env: { ...process.env, CI: 'true' },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0);
  assert.equal((result.stdout + result.stderr).length, 0);
  assert.deepEqual(
    readYaml(new URL('src/content/contact.yaml', root)),
    contact,
  );
  const file = new URL(contactFixturePath, root);
  const aliases = readYaml(file);
  const rendered = fixtureContact(contact, aliases);
  const original = {
    default: contact.email.address,
    assign: contact.variants.assign.email.address,
  };
  assert.equal(rendered.email.address, aliases.default);
  assert.equal(rendered.variants.assign.email.address, aliases.assign);
  for (const address of Object.values(original)) {
    assert.equal(readFileSync(file, 'utf8').includes(address), false);
    assert.equal(JSON.stringify(rendered).includes(address), false);
  }

  for (const variant of ['default', 'assign']) {
    const other = variant === 'default' ? 'assign' : 'default';
    for (const forbidden of [original[other], aliases[other]]) {
      write(
        'dist/probe.html',
        `<meta name="description" content="${forbidden.replace('@', '&#64;')}">`,
      );
      write(
        'dist/probe.json',
        JSON.stringify({ value: forbidden }).replace('@', '\\u0040'),
      );
      assert.throws(() => checkVariant(variant, root), {
        message: `[${variant}] leak/header check failed\nprobe.html: forbidden email\nprobe.json: forbidden email`,
      });
    }
    write('dist/probe.html', aliases[variant] + ' other-' + original[other]);
    write(
      'dist/probe.json',
      JSON.stringify({ value: 'other-' + aliases[other] }),
    );
    checkVariant(variant, root);
  }
});
