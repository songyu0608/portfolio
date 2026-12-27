// CI의 일회용 checkout에서만 실행한다. 배포 작업은 별도 checkout을 쓴다.
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  checkContentYaml,
  contactFixturePath,
  maskContactEmails,
  readYaml,
} from './content-yaml.mjs';

if (process.env.CI !== 'true')
  throw new Error('Expected a disposable CI checkout');
checkContentYaml();
const contact = readYaml('src/content/contact.yaml');
const fixtures = {
  default: 'public69@example.test',
  assign: 'assign69@example.test',
};
const mask = maskContactEmails(contact, fixtures);

// 검사 기준인 contact.yaml은 그대로 두고 Astro가 읽을 때만 메모리에서 치환한다.
for (const file of globSync([
  'src/content/**/*.yaml',
  'tests/e2e/__snapshots__/**/*.aria.yml',
])) {
  if (resolve(file) === resolve('src/content/contact.yaml')) continue;
  const source = readFileSync(file, 'utf8');
  const masked = mask(source);
  if (masked !== source) writeFileSync(file, masked);
}

// 원문이나 원문에서 파생된 식별자는 별도 파일·환경 변수에 저장하지 않는다.
mkdirSync(dirname(contactFixturePath), { recursive: true });
writeFileSync(contactFixturePath, JSON.stringify(fixtures));
