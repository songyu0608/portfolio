// CI의 일회용 checkout에서만 실행한다. 배포 작업은 별도 checkout을 쓴다.
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { checkContentYaml, readYaml } from './content-yaml.mjs';

if (process.env.CI !== 'true')
  throw new Error('Expected a disposable CI checkout');
checkContentYaml();
const contact = readYaml('src/content/contact.yaml');
const addresses = [
  contact?.email?.address,
  contact?.variants?.assign?.email?.address,
];
if (
  addresses.some(
    (address) =>
      typeof address !== 'string' ||
      !/^[^\s@]+@[^\s@.][^\s@]*\.[^\s@]+$/.test(address),
  ) ||
  addresses[0].toLowerCase() === addresses[1].toLowerCase()
)
  throw new Error('[variant] Expected distinct contact addresses');

// 원고에 잘못 섞인 다른 변형의 주소도 같은 가상 값으로 치환해 검사가 실패하도록 한다.
const fixtures = new Map([
  [addresses[0].toLowerCase(), 'public69@example.test'],
  [addresses[1].toLowerCase(), 'assign69@example.test'],
]);
const pattern = new RegExp(
  addresses
    .map(RegExp.escape)
    .sort((a, b) => b.length - a.length)
    .join('|'),
  'gi',
);
for (const file of globSync([
  'src/content/**/*.yaml',
  'tests/e2e/__snapshots__/**/*.aria.yml',
])) {
  const source = readFileSync(file, 'utf8');
  const masked = source.replace(pattern, (match) =>
    fixtures.get(match.toLowerCase()),
  );
  if (masked !== source) writeFileSync(file, masked);
}

const masked = readYaml('src/content/contact.yaml');
if (
  masked.email.address !== fixtures.get(addresses[0].toLowerCase()) ||
  masked.variants.assign.email.address !==
    fixtures.get(addresses[1].toLowerCase())
) {
  throw new Error('[variant] Contact fixture substitution failed');
}
