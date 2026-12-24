import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { checkOutput } from './check-variant.mjs';
import { contactIntroPlaceholder } from '../src/lib/contact-variant.ts';

const contact = {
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

test('라이선스 출처는 유지하고 개인 프로필·저장소와 기본 사이트만 검출한다', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'variant-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const root = pathToFileURL(dir + '/');
  const write = (file, body) => writeFileSync(new URL(file, root), body);
  write('_headers', '/*\n  X-Robots-Tag: noindex\n');
  const notice =
    'https://github.com/synthetic-account-other/icon https://linkedin.com/company/third-party';
  write('NOTICE.txt', notice);
  checkOutput(root, contact);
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
      () => checkOutput(root, contact),
      (error) => {
        assert.ok(error.message.includes(file + ': forbidden ' + kind));
        assert.ok(!error.message.toLowerCase().includes(body.toLowerCase()));
        return true;
      },
    );
    write(file, notice);
  }
  write('_headers', '/*\n  Other: value\n/assets/*\n  X-Robots-Tag: noindex\n');
  assert.throws(() => checkOutput(root, contact), /noindex/);
});
