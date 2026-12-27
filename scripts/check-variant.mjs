import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { decodeHTML } from 'entities';
import { sites } from '../astro.config.mjs';
import { contactFixturePath, readYaml } from './content-yaml.mjs';

export function globalHeaders(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === '/*');
  if (start < 0) return '';
  let end = start + 1;
  while (end < lines.length && !/^\S/.test(lines[end].replace(/^#.*$/, '')))
    end++;
  return lines.slice(start + 1, end).join('\n');
}

// 접두사가 더 붙은 계정이나 다른 도메인은 별개다. 문장 끝 마침표는 허용한다.
function token(value, before) {
  const pattern = new RegExp(
    String.raw`(?<![${before}])${RegExp.escape(value)}(?![a-z0-9_-]|\.[a-z0-9_-])`,
    'i',
  );
  return (text) => pattern.test(text);
}

// 프로필 링크는 URL 파서가 정규화한 호스트와 경로로도 검사한다.
// 예를 들어 기본 포트, 대소문자, 경로의 ../ 등은 브라우저에서 사라질 수 있다.
function normalizeLinks(source) {
  const text = source
    .replaceAll('\\/', '/')
    .replace(/%([\da-f]{2})/gi, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    );
  const normalized = [];
  for (const [link] of text.matchAll(/(?:https?:)?\/\/[^\s"'<>]+/gi)) {
    const url = URL.parse(link, 'https://example.test');
    if (url) normalized.push(url.hostname.replace(/\.$/, '') + url.pathname);
  }
  return [source, text, ...normalized].join('\n');
}

function leakRules(contact, variant, fixtures) {
  if (variant !== 'default' && variant !== 'assign')
    throw new Error('Unknown SITE_VARIANT');
  const assign = contact.variants?.assign;
  if (!Array.isArray(assign?.links) || assign.links.length !== 0)
    throw new Error('[variant] Expected empty assign contact links');
  const other = variant === 'assign' ? 'default' : 'assign';
  const email = (other === 'default' ? contact : assign).email?.address;
  if (!email) throw new Error('[variant] Missing contact email');
  const emails = [email];
  if (fixtures !== undefined) {
    if (!fixtures?.[other])
      throw new Error('[variant] Missing contact fixture');
    emails.push(fixtures[other]);
  }
  const forbidden = emails.map((address) =>
    token(address, 'a-z0-9_.%+!#$&*^|~-'),
  );
  const host = new URL(sites[other]).hostname;
  const rules = [
    {
      kind: 'email',
      matches: (text) => forbidden.some((matches) => matches(text)),
    },
    { kind: other + ' site', matches: token(host, 'a-z0-9_.-') },
  ];
  if (variant === 'default') return rules;

  // 호스트가 같은 제3자 출처는 허용하고 프로필과 하위 저장소만 차단한다.
  for (const link of contact.links ?? []) {
    if (!URL.canParse(link.url))
      throw new Error('[assign] Invalid profile URL');
    const url = new URL(link.url);
    const path = url.pathname.replace(/\/+$/, '');
    if (!path) throw new Error('[assign] Missing profile path');
    const domain = url.hostname.replace(/^www\./, '');
    const pattern = new RegExp(
      '(?:^|[^a-z0-9.-])(?:www\\.)?' +
        RegExp.escape(domain) +
        '\\.?(?::\\d+)?' +
        RegExp.escape(path) +
        '(?![a-z0-9_.-])',
      'i',
    );
    const kind = link.id === 'github' ? 'github link' : 'linkedin link';
    rules.push({ kind, matches: (body) => pattern.test(body) });
  }
  return rules;
}

function inspectFile(file, source, variant, rules, errors) {
  let text = source;
  if (/\.json$/i.test(file)) {
    let data;
    try {
      data = JSON.parse(source);
    } catch {
      errors.push(file + ': invalid JSON');
      return;
    }
    if (variant === 'assign' && /(?:^|\/)commands\.json$/i.test(file)) {
      const links = data?.contact?.links;
      if (!Array.isArray(links) || links.length !== 0)
        errors.push(file + ': expected empty contact links');
    }
    // 키와 중첩된 문자열의 유니코드 이스케이프도 확인한다.
    text += '\n' + JSON.stringify(data);
  } else if (/\.(?:html?|xml|svg)$/i.test(file)) {
    // HTML에 다시 이스케이프된 숫자 참조까지 검사한다.
    const decoded = decodeHTML(source);
    text += '\n' + decoded + '\n' + decodeHTML(decoded);
  }
  const body = normalizeLinks(text);
  for (const { kind, matches } of rules)
    if (matches(body)) errors.push(file + ': forbidden ' + kind);
}

export function checkOutput(root, contact, variant, fixtures) {
  const rules = leakRules(contact, variant, fixtures);
  const errors = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = new URL(
        encodeURIComponent(entry.name) + (entry.isDirectory() ? '/' : ''),
        dir,
      );
      if (entry.isDirectory()) walk(path);
      else if (
        /\.(?:html?|m?js|cjs|json|xml|txt|svg|css)$|^_(?:headers|redirects)$/i.test(
          entry.name,
        )
      ) {
        const file = path.href.slice(root.href.length);
        inspectFile(file, readFileSync(path, 'utf8'), variant, rules, errors);
      }
    }
  }
  walk(root);
  if (
    !/^\s*X-Robots-Tag:\s*noindex\s*$/im.test(
      globalHeaders(readFileSync(new URL('_headers', root), 'utf8')),
    )
  )
    errors.push('dist/_headers: /* must contain X-Robots-Tag: noindex');
  if (errors.length)
    throw new Error(
      `[${variant}] leak/header check failed\n` + errors.join('\n'),
    );
}

export function checkVariant(variant, root = new URL('../', import.meta.url)) {
  const fixture = new URL(contactFixturePath, root);
  checkOutput(
    new URL('dist/', root),
    readYaml(new URL('src/content/contact.yaml', root)),
    variant,
    existsSync(fixture) ? readYaml(fixture) : undefined,
  );
  console.log(`[${variant}] leak check passed; /* noindex confirmed`);
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  checkVariant(process.env.SITE_VARIANT ?? 'default');
