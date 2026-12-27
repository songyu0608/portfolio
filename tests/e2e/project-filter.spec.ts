// T24 기간 타임라인의 기술 칩(docs/DESIGN.md §7). 칩은 맞지 않는 행을 흐리게 할 뿐 숨기지 않는다(AGENTS.md §7).
// 칩 목록·개수·문구는 빌드 결과와 src/i18n/ui.ts에서 읽는다(하드코딩하지 않음).
import { expect, test } from '@playwright/test';
import { representativePages, ui } from './support/site';

for (const { path: pagePath, locale, kind } of representativePages()) {
  if (kind !== 'projects') continue;

  test(`기술 칩이 행을 숨기지 않고 강조만 바꾼다 ${pagePath}`, async ({
    page,
  }) => {
    await page.goto(pagePath, { waitUntil: 'networkidle' });
    const text = ui[locale].projects.timeline;
    const root = page.locator('[data-project-timeline]').filter({
      has: page.locator('[data-project-filter]'),
    });
    const filter = root.locator('[data-project-filter]');
    // JS가 켜진 문서(html.js)에서만 칩을 보인다. JS가 없을 때는 아래 테스트.
    await expect(filter).toBeVisible();
    const rows = root.locator('article[data-project]');
    const total = await rows.count();
    const status = filter.locator('[data-filter-status]');
    const chips = filter.getByRole('button');
    const all = chips.first();
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await expect(status).toHaveText(text.idle);

    for (const chip of (await chips.all()).slice(1)) {
      const id = await chip.getAttribute('data-filter');
      const name = await chip.getAttribute('data-label');
      const count = await rows.evaluateAll(
        (els, filterId) =>
          els.filter((el) =>
            (el.getAttribute('data-filters') ?? '')
              .split(' ')
              .includes(filterId),
          ).length,
        id ?? '',
      );
      await chip.click();
      await expect(chip).toHaveAttribute('aria-pressed', 'true');
      await expect(all).toHaveAttribute('aria-pressed', 'false');
      await expect(status).toHaveText(
        text.result
          .replace('{name}', name ?? '')
          .replace('{count}', String(count)),
      );
      // 모든 행이 그대로 보이고, 맞지 않는 행에만 data-dim이 붙는다.
      await expect(rows).toHaveCount(total);
      for (const row of await rows.all()) await expect(row).toBeVisible();
      await expect(root.locator('article[data-project][data-dim]')).toHaveCount(
        total - count,
      );
      // 흐린 행은 모두 그 기술을 쓰지 않은 행이다.
      expect(
        await root
          .locator('article[data-project][data-dim]')
          .evaluateAll(
            (els, filterId) =>
              els.filter((el) =>
                (el.getAttribute('data-filters') ?? '')
                  .split(' ')
                  .includes(filterId),
              ).length,
            id ?? '',
          ),
      ).toBe(0);
    }

    await all.click();
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await expect(status).toHaveText(text.idle);
    await expect(root.locator('[data-dim]')).toHaveCount(0);
  });

  test.describe('JS 없음', () => {
    test.use({ javaScriptEnabled: false });

    test(`JS가 없으면 기술 칩이 보이지 않고 행은 모두 보인다 ${pagePath}`, async ({
      page,
    }) => {
      await page.goto(pagePath);
      await expect(page.locator('[data-project-filter]')).toBeHidden();
      const rows = page.locator('article[data-project]');
      expect(await rows.count()).toBeGreaterThan(0);
      for (const row of await rows.all()) await expect(row).toBeVisible();
    });
  });
}
