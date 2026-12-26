// Astro가 사용하는 YAML 파서를 같은 패키지 경로에서 찾는다(pnpm의 격리된 의존성).
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { sites } from '../astro.config.mjs';

function readContact() {
  const require = createRequire(import.meta.url);
  let parse;
  try {
    ({ parse } = require(
      require.resolve('yaml', {
        paths: [require.resolve('astro/package.json')],
      }),
    ));
  } catch {
    throw new Error(
      '[variant] Cannot load Astro’s YAML parser. Check the locked Astro dependency.',
    );
  }
  const source = readFileSync(
    new URL('../src/content/contact.yaml', import.meta.url),
    'utf8',
  );
  try {
    return parse(source);
  } catch {
    // YAML 파서의 오류에는 원문 일부가 포함된다.
    throw new Error('[variant] Invalid contact.yaml');
  }
}

export function globalHeaders(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === '/*');
  if (start < 0) return '';
  let end = start + 1;
  while (end < lines.length && !/^\S/.test(lines[end].replace(/^#.*$/, '')))
    end++;
  return lines.slice(start + 1, end).join('\n');
}

function leakRules(contact, variant) {
  if (variant !== 'default' && variant !== 'assign')
    throw new Error('Unknown SITE_VARIANT');
  const assign = contact.variants?.assign;
  if (!Array.isArray(assign?.links) || assign.links.length !== 0)
    throw new Error('[variant] Expected empty assign contact links');
  const other = variant === 'assign' ? 'default' : 'assign';
  const email = (other === 'default' ? contact : assign).email?.address;
  if (!email) throw new Error('[variant] Missing contact email');
  const host = new URL(sites[other]).hostname;
  const address = email.toLowerCase();
  const rules = [
    { kind: 'email', matches: (body) => body.includes(address) },
    { kind: other + ' site', matches: (body) => body.includes(host) },
  ];
  if (variant === 'default') return rules;

  // 호스트가 같은 제3자 출처는 허용하고 프로필과 하위 저장소만 차단한다.
  for (const link of contact.links ?? []) {
    if (!URL.canParse(link.url))
      throw new Error('[assign] Invalid profile URL');
    const url = new URL(link.url);
    const path = url.pathname.replace(/\/+$/, '');
    if (!path) throw new Error('[assign] Missing profile path');
    const profile = url.hostname.replace(/^www\./, '') + path;
    const pattern = new RegExp(
      '(?:^|[^a-z0-9.-])(?:www\\.)?' +
        RegExp.escape(profile) +
        '(?![a-z0-9_.-])',
      'i',
    );
    const kind = link.id === 'github' ? 'github link' : 'linkedin link';
    rules.push({ kind, matches: (body) => pattern.test(body) });
  }
  return rules;
}

function hasEmptyContactLinks(json) {
  try {
    const links = JSON.parse(json)?.contact?.links;
    return Array.isArray(links) && links.length === 0;
  } catch {
    return false;
  }
}

export function checkOutput(root, contact, variant) {
  const rules = leakRules(contact, variant);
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
        const source = readFileSync(path, 'utf8');
        if (
          variant === 'assign' &&
          entry.name === 'commands.json' &&
          !hasEmptyContactLinks(source)
        )
          errors.push(file + ': expected empty contact links');
        const body = source.toLowerCase().replaceAll('\\/', '/');
        for (const { kind, matches } of rules)
          if (matches(body)) errors.push(file + ': forbidden ' + kind);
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

export function checkVariant(variant) {
  checkOutput(new URL('../dist/', import.meta.url), readContact(), variant);
  console.log(`[${variant}] leak check passed; /* noindex confirmed`);
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  checkVariant(process.env.SITE_VARIANT ?? 'default');
