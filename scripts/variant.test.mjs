import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { sites } from '../astro.config.mjs';
import { checkOutput } from './check-variant.mjs';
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
      'https:\\/\\/github.com\\/synthetic-account\\/repo',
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
