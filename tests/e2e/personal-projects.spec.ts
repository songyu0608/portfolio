import { expect, test } from '@playwright/test';
import {
  personalTools,
  translationExtension,
} from '../../src/content/personal-projects';
import { sitePages, ui } from './support/site';

for (const { locale, path, kind } of sitePages()) {
  if (kind !== 'projects') continue;
  for (const width of [320, 1280]) {
    test(
      '개인 개발의 저장소와 상세 동선 ' + path + ' ' + width,
      async ({ page }) => {
        await page.setViewportSize({ width, height: 860 });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const group = page.getByRole('region', {
          name: ui[locale].projects.others,
        });
        const cards = group.getByRole('article');
        await expect(cards).toHaveCount(3);
        const projects = [translationExtension, ...personalTools];
        for (const [i, project] of projects.entries()) {
          const card = cards.nth(i);
          const repo = card.getByRole('link', { name: /^GitHub/ });
          await expect(repo).toHaveAttribute(
            'href',
            'https://github.com/songyu0608/' + project.repo,
          );
          await expect(repo.locator('[aria-hidden=true]').first()).toHaveCSS(
            'background-image',
            /GitHub_Invertocat_/,
          );
          await expect(card.getByRole('link')).toHaveCount(i === 0 ? 2 : 1);
          await expect(card.locator('.tag')).toHaveCount(3);
          await expect(
            card.locator(
              '.tag:is(a,button,[tabindex]), .tag :is(a,button,[tabindex])',
            ),
          ).toHaveCount(0);
        }
        const [lead, first, second] = await cards.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().toJSON()),
        );
        expect(first.top).toBeGreaterThan(lead.bottom);
        if (width === 320) {
          expect(second.top).toBeGreaterThan(first.bottom);
          expect(second.width).toBe(lead.width);
        } else {
          expect(second.left).toBeGreaterThan(first.right);
          expect(first.top).toBe(second.top);
          expect(second.right).toBe(lead.right);
        }
        const link = group.getByRole('link', { name: ui[locale].project.more });
        await link.press('Enter');
        await expect(page).toHaveURL(path + translationExtension.slug + '/');
      },
    );
  }
}
