import { globSync, readFileSync } from 'node:fs';
import { parseDocument } from 'yaml';

const content = new URL('../src/content/', import.meta.url);

// Astro의 YAML 설정을 맞추되 파서가 보여 주는 원문과 스택은 전달하지 않는다.
export function readYaml(file) {
  try {
    const document = parseDocument(readFileSync(file, 'utf8'), {
      customTags: ['timestamp'],
      merge: true,
      schema: 'core',
      prettyErrors: false,
    });
    if (document.errors.length || document.warnings.length) throw new Error();
    return document.toJS();
  } catch {
    throw new Error('[variant] Invalid content YAML');
  }
}

export function checkContentYaml() {
  for (const file of globSync('**/*.{yaml,yml}', { cwd: content })) {
    readYaml(new URL(file, content));
  }
}

// 일회용 CI checkout에만 생기는 파일이다. 원본 주소는 contact.yaml에만 둔다.
export const contactFixturePath =
  'node_modules/.cache/portfolio-ci-addresses.json';

export function maskContactEmails(contact, fixtures) {
  const addresses = [
    contact?.email?.address,
    contact?.variants?.assign?.email?.address,
  ];
  if (
    addresses.some(
      (value) =>
        typeof value !== 'string' ||
        !/^[^\s@]+@[^\s@.][^\s@]*\.[^\s@]+$/.test(value),
    ) ||
    addresses[0].toLowerCase() === addresses[1].toLowerCase()
  )
    throw new Error('[variant] Expected distinct contact addresses');
  const pattern = new RegExp(
    addresses
      .map(RegExp.escape)
      .sort((a, b) => b.length - a.length)
      .join('|'),
    'gi',
  );
  return (text) =>
    text.replace(pattern, (match) =>
      match.toLowerCase() === addresses[0].toLowerCase()
        ? fixtures.default
        : fixtures.assign,
    );
}

// 원본은 다시 쓰지 않고 가상 값만 Astro의 콘텐츠 저장소에 넘긴다.
export function fixtureContact(contact, fixtures) {
  const mask = maskContactEmails(contact, fixtures);
  const result = JSON.parse(
    JSON.stringify(contact, (_, value) =>
      typeof value === 'string' ? mask(value) : value,
    ),
  );
  if (
    result.email.address !== fixtures.default ||
    result.variants.assign.email.address !== fixtures.assign
  )
    throw new Error('[variant] Contact fixture substitution failed');
  return result;
}
