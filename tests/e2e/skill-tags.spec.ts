import { expect, test } from '@playwright/test';
import { commandData, sitePages, ui } from './support/site';

for (const { path, locale, kind } of sitePages()) {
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
    // 이름 전체를 사용한다. 다른 기술명에 포함된 글자나 사용 도구를 별도로 해석하지 않는다.
    const files = new Map([
      ['Python', '/brands/python-logo-only.svg'],
      ['PySpark', '/brands/outline-star.svg'],
      ['JavaScript', '/brands/javascript.svg'],
      ['PHP', '/brands/php.svg'],
      ['HTML', '/brands/code.svg'],
      ['CSS', '/brands/css.svg'],
      ['Chrome Extensions', '/brands/extension.svg'],
      ['Claude Code', '/brands/claude.svg'],
      ['IBM Bob', '/brands/bob-color.svg'],
      ['Codex', '/brands/codex.svg'],
      ['PostgreSQL', '/brands/postgresql.svg'],
      ['Linux', '/brands/tux-bw.svg'],
    ]);
    const rendered = await badges.evaluateAll((els) =>
      els.map((el) => ({
        label: Array.from(el.childNodes)
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.textContent)
          .join('')
          .trim(),
        icons: Array.from(el.querySelectorAll('img')).map((img) => ({
          source: img.getAttribute('src'),
          decorative: img.alt === '' && !!img.closest('[aria-hidden="true"]'),
          loaded: img.complete && img.naturalWidth > 0,
        })),
        displayOnly:
          el.tagName === 'SPAN' &&
          !el.closest('a, button, [role="link"], [role="button"]') &&
          el.tabIndex === -1 &&
          getComputedStyle(el).cursor !== 'pointer' &&
          !el.hasAttribute('tabindex') &&
          !el.querySelector(
            'a, button, [tabindex], [role="link"], [role="button"]',
          ) &&
          !el.hasAttribute('href'),
      })),
    );
    for (const { label, icons, displayOnly } of rendered) {
      const source = files.get(label);
      expect(icons, label).toEqual(
        source ? [{ source, decorative: true, loaded: true }] : [],
      );
      expect(displayOnly, label).toBe(true);
    }
    await expect(badges.locator('svg, use')).toHaveCount(0);
    // 카드 전체를 덮는 제목 링크가 배지 위까지 클릭을 가로채면 실패한다.
    for (const chip of await page
      .locator('article[data-tilt] .tag')
      .filter({ hasText: /^(PySpark|JavaScript)$/ })
      .all()) {
      const initial = page.url();
      await chip.click();
      expect(page.url()).toBe(initial);
      await expect(chip).not.toBeFocused();
      await expect(chip).toHaveCSS('text-decoration-line', 'none');
    }
    expect(external).toEqual([]);

    if (kind === 'home') {
      const section = page.getByRole('region', {
        name: ui[locale].home.skills.title,
      });
      const heading = section.getByRole('heading', {
        name: ui[locale].skill.aiTools,
      });
      await expect(heading).toBeVisible();
      const tools = heading.locator('..').getByRole('list');
      await expect(tools.locator('img')).toHaveCount(3);
      expect(await tools.getByRole('listitem').count()).toBeGreaterThan(0);
      await expect(section.locator('.tag--featured')).toHaveCount(0);

      // 분류를 묶어도 기존 기술은 빠지거나 중복되지 않아야 한다.
      const expected = commandData(locale).skills.flatMap((category) =>
        category.items.map(({ name }) => name),
      );
      const actual = await section.locator('.tag').allTextContents();
      expect(actual.toSorted()).toEqual(expected.toSorted());
    }
  });
}

const gitHubProjects = new Set([
  'staff-leave-approval',
  'legal-search',
  'customer-id-integration',
  'data-platform',
]);

for (const { path, kind } of sitePages()) {
  if (!['home', 'about', 'projects', 'detail'].includes(kind)) continue;
  test('프로젝트별 GitHub 사용 표시 ' + path, async ({ page }) => {
    await page.goto(path);
    const chips = page.locator('main .tag').filter({ hasText: /^GitHub$/ });
    const projectChips = chips.filter({
      has: page.locator('[aria-hidden="true"]'),
    });
    const expected =
      kind === 'home'
        ? 2
        : kind === 'detail'
          ? Number(gitHubProjects.has(path.split('/').at(-2)!))
          : gitHubProjects.size;
    await expect(projectChips).toHaveCount(expected);
    await expect(chips).toHaveCount(
      expected + Number(kind === 'home' || kind === 'about'),
    );
    if (kind === 'projects' || kind === 'home') {
      for (const card of await page.locator('main article[data-tilt]').all()) {
        const href = await card
          .getByRole('heading')
          .getByRole('link')
          .getAttribute('href');
        await expect(
          card.locator('.tag').filter({ hasText: /^GitHub$/ }),
        ).toHaveCount(Number(gitHubProjects.has(href!.split('/').at(-2)!)));
      }
    } else if (kind === 'about') {
      for (const [id, count] of [
        ['about-career-title', 1],
        ['about-project-history', 3],
        ['about-skills-title', 1],
      ] as const) {
        await expect(
          page
            .locator('[aria-labelledby="' + id + '"] .tag')
            .filter({ hasText: /^GitHub$/ }),
        ).toHaveCount(count);
      }
    }
    for (const chip of await projectChips.all()) {
      expect(
        await chip.evaluate(
          (el) =>
            el.tagName === 'SPAN' &&
            !el.closest('a,button,[role=link]') &&
            !el.hasAttribute('tabindex'),
        ),
      ).toBe(true);
      const mark = chip.locator('[aria-hidden="true"]');
      await expect(mark).toHaveCSS(
        'background-image',
        /\/brands\/GitHub_Invertocat_(Black|White)\.svg/,
      );
      await expect(mark).toHaveCSS('width', '18px');
      await expect(mark).toHaveCSS('height', '18px');
    }
  });
}
