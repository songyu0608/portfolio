import { expect, test } from '@playwright/test';

for (const locale of ['ja', 'en'] as const) {
  for (const width of [320, 375, 1280]) {
    test(`홈 연락 버튼 /${locale}/ ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/${locale}/`);

      const hero = page.locator('section[aria-labelledby="home-title"]');
      const actions = hero.getByRole('link');
      const footer = page.locator('footer');
      const email = actions.nth(0);
      const emailLabel = locale === 'ja' ? 'メール' : 'Email';
      await expect(actions).toHaveCount(3);
      await expect(email).toHaveAccessibleName(
        locale === 'ja' ? 'メールで連絡' : 'Email me',
      );
      const emailHref = await footer
        .getByRole('link', { name: emailLabel, exact: true })
        .getAttribute('href');
      expect(emailHref).toMatch(/^mailto:.+@.+$/);
      await expect(email).toHaveAttribute('href', emailHref!);
      await expect(email).toHaveClass(/button--primary/);

      for (const [index, name] of ['LinkedIn', 'GitHub'].entries()) {
        const link = actions.nth(index + 1);
        await expect(link).toHaveAccessibleName(name);
        const href = await footer
          .getByRole('link', { name, exact: true })
          .getAttribute('href');
        expect(href).toMatch(/^https:\/\//);
        await expect(link).toHaveAttribute('href', href!);
        await expect(link).not.toHaveClass(/button--primary/);
        const mark = link.locator('[aria-hidden="true"]');
        await expect(mark).toBeVisible();
        const image = await mark.evaluate(
          (el) => getComputedStyle(el).backgroundImage,
        );
        const src = image.match(/^url\("(.+)"\)$/)?.[1];
        expect(src).toBeTruthy();
        expect(new URL(src!).origin).toBe(new URL(page.url()).origin);
        expect((await page.request.get(src!)).ok()).toBe(true);
      }

      await email.focus();
      const rowTops: number[] = [];
      for (let index = 0; index < 3; index++) {
        const link = actions.nth(index);
        await expect(link).toBeVisible();
        await expect(link).toBeFocused();
        const box = await link.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
        expect(box!.height).toBeGreaterThanOrEqual(44);
        rowTops.push(box!.y);
        await page.keyboard.press('Tab');
      }
      if (width >= 375) expect(new Set(rowTops).size).toBe(1);
    });
  }
}
