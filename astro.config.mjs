import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { checkContentYaml } from './scripts/content-yaml.mjs';
import fontSubset from './scripts/font-subset.mjs';

// 사이트의 절대 주소. canonical·hreflang·OG·sitemap·robots의 절대 URL은 모두 이 값에서 만든다(T13).
const site = requireOrigin('https://portfolio.songyu0608.workers.dev');

function requireOrigin(value) {
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.origin !== value ||
    /(^|\.)example\.?$/.test(url.hostname)
  )
    throw new Error('Expected a non-placeholder HTTPS origin');
  return value;
}

export default defineConfig({
  output: 'static',
  site: resolveSite(),
  trailingSlash: 'always',
  integrations: [
    // 콘텐츠 로더가 파싱 오류에 연락처 원문을 포함하기 전에 검사한다.
    {
      name: 'portfolio:content-yaml',
      hooks: { 'astro:config:setup': checkContentYaml },
    },
    react(),
    // 일본어 페이지에서 가나·문장부호가 든 범위(400·700)만 preload한다. 대체 글꼴과 폭이 달라 첫 화면
    // 줄바꿈을 바꾸는 글자들이다. 라틴 범위까지 넣으면 파일 4개가 대역을 나눠 늦게 도착해 CLS가 오히려
    // 커졌다(T11 측정, docs/DESIGN.md §2).
    fontSubset({
      preloadCss: [
        '@fontsource/ibm-plex-sans-jp/400.css',
        '@fontsource/ibm-plex-sans-jp/700.css',
      ],
      preloadChars: { ja: 'あ' },
    }),
  ],
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja', 'en'],
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});

// 기본 사이트와 어사인용 사이트는 같은 주소 검사를 거친다.
function variantSites() {
  return {
    default: site,
    assign: requireOrigin('https://profile.songyu0608.workers.dev'),
  };
}

function resolveSite() {
  const variant = process.env.SITE_VARIANT ?? 'default';
  const origins = variantSites();
  if (!Object.hasOwn(origins, variant)) throw new Error('Unknown SITE_VARIANT');
  return origins[variant];
}

export const sites = variantSites();
