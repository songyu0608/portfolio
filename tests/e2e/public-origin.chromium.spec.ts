// 기본 사이트의 배포 주소를 Astro 설정이나 sitemap에서 추론하지 않는다.
import { expect, test } from '@playwright/test';
import { builtPagePaths, pairPath } from './support/site';

const origin = 'https://portfolio.songyu0608.workers.dev';

test('기본 사이트의 sitemap과 모든 언어 링크가 공개 주소를 쓴다', async ({
  request,
}) => {
  const paths = builtPagePaths();
  expect(paths.length).toBeGreaterThan(0);
  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => url,
  );
  expect(locations.sort()).toEqual(paths.map((path) => origin + path));
  const alternates = [...xml.matchAll(/<xhtml:link [^>]*href="([^"]+)"/g)].map(
    ([, url]) => url,
  );
  const expected = paths.flatMap((path) =>
    (['ja', 'en', 'ja'] as const).map((code) => origin + pairPath(path, code)),
  );
  expect(alternates.sort()).toEqual(expected.sort());
});
