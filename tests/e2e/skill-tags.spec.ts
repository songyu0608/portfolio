import { expect, test } from '@playwright/test';
import { sitePages, ui } from './support/site';

for (const { path, locale, kind } of sitePages()) {
  if (kind !== 'home' && kind !== 'projects' && kind !== 'about') continue;

  test(`기술 배지 장식과 텍스트 ${path}`, async ({ page, baseURL }) => {
    // Firefox에서는 preload 요청이 page.url() 갱신보다 먼저 올 수 있다.
    const origin = new URL(path, baseURL).origin;
    const external: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).origin !== origin) {
        external.push(request.url());
      }
    });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    const badges = page.locator('main .tag');
    const icons = badges.locator('svg');
    expect(await icons.count()).toBeGreaterThan(0);
    await expect(icons).toHaveCount(
      await badges
        .locator('svg[aria-hidden="true"][focusable="false"] > path[d]')
        .count(),
    );
    expect(await badges.locator('img, use').count()).toBe(0);
    expect(external).toEqual([]);

    if (kind === 'home') {
      const section = page.getByRole('region', {
        name: ui[locale].home.skills.title,
      });
      await expect(
        section.getByRole('heading', { name: ui[locale].skill.aiTools }),
      ).toBeVisible();
      const tools = section.getByRole('list').nth(1);
      await expect(tools.locator('.tag--featured, svg')).toHaveCount(0);
      expect(await tools.getByRole('listitem').count()).toBeGreaterThan(0);
    }
  });
}
