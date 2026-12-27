// 2-9 레이아웃, Chromium만(T15): 텍스트 간격(1.4.12) 주입 시 잘림 0, CSS 순서 회귀(T12 이월).
import { expect, test, type Locator, type Page } from '@playwright/test';
import { horizontalOverflow } from './support/layout';
import { representativePages, sitePages, ui } from './support/site';

// WCAG 1.4.12 텍스트 간격(docs/DESIGN.md §11 화면 크기·글자)
const TEXT_SPACING = `
  * {
    line-height: 1.5 !important;
    letter-spacing: 0.12em !important;
    word-spacing: 0.16em !important;
  }
  p { margin-bottom: 2em !important; }
`;

/**
 * 텍스트 간격을 넣은 뒤 내용이 상자를 벗어난 요소.
 * - 넘친 내용을 숨기는(overflow hidden·clip) 요소에서 내용이 잘린 것
 * - 글자를 직접 담은 블록 요소(버튼·제목·문단 등)에서 글자가 상자 밖으로 넘친 것(고정 높이 등)
 * 시각적으로 숨긴 텍스트(.sr-only, 1px)와 SVG는 뺀다.
 */
const clipped = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const hides = (value: string) => value === 'hidden' || value === 'clip';
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (el.closest('svg')) continue;
      const style = getComputedStyle(el);
      if (['inline', 'contents', 'none'].includes(style.display)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) continue;
      const overX = el.scrollWidth > el.clientWidth + 1;
      const overY = el.scrollHeight > el.clientHeight + 1;
      const hasText = [...el.childNodes].some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
      const cut =
        (hides(style.overflowX) && overX) ||
        (hides(style.overflowY) && overY) ||
        (hasText && (overX || overY));
      if (cut) {
        found.push(
          `${el.tagName.toLowerCase()}.${el.className} "${(el.textContent ?? '').trim().slice(0, 30)}"`,
        );
      }
    }
    return found;
  });

for (const { path: pagePath } of sitePages()) {
  test(`텍스트 간격 주입 시 잘림 없음 ${pagePath}`, async ({ page }) => {
    for (const width of [375, 640]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(pagePath);
      await page.addStyleTag({ content: TEXT_SPACING });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect(await clipped(page), `${width}px 잘린 요소`).toEqual([]);
      expect(await horizontalOverflow(page), `${width}px 가로 넘침`).toBe(0);
    }
  });
}

// 브라우저 기본 글꼴을 키운 경우(Firefox 설정 24px·32px 등, WCAG 1.4.4). 기술 띠가 멈춘 상태(reduced-motion,
// 이 설정의 기본)에서 모든 기술명이 섹션 안에 끝까지 보여야 한다(T21 리뷰 지적).
for (const { path: pagePath } of sitePages().filter((p) => p.kind === 'home')) {
  for (const [width, fontSize] of [
    [320, 24],
    [375, 32],
  ] as const) {
    test(`글자 확대 ${fontSize}px에서 기술명이 잘리지 않음 ${pagePath} ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(pagePath);
      await page.addStyleTag({ content: `html { font-size: ${fontSize}px; }` });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect(await horizontalOverflow(page), '가로 넘침').toBe(0);
      const outside = await page
        .locator('[data-marquee] > ul:not([aria-hidden="true"]) .tag')
        .evaluateAll((tags) =>
          tags
            .map((tag) => {
              const section = tag.closest('section')!.getBoundingClientRect();
              const box = tag.getBoundingClientRect();
              const inside =
                box.width > 0 &&
                box.left >= section.left - 0.5 &&
                box.right <= section.right + 0.5 &&
                tag.scrollWidth <= tag.clientWidth + 1;
              return inside ? '' : (tag.textContent ?? '').trim();
            })
            .filter(Boolean),
        );
      expect(outside, '섹션 밖으로 나간 기술명').toEqual([]);
    });
  }
}

// 글자를 키운 경우 Home 경력 요약의 제목·역할 글자와 일하는 방식 3칸이 화면 안에서 끝까지 읽혀야 한다(T23 리뷰).
// 문서의 scrollWidth만 보면 넘친 부분을 자른 상자에서 통과하므로 글자의 실제 경계(Range)를 잰다.
for (const { path: pagePath } of sitePages().filter((p) => p.kind === 'home')) {
  for (const width of [640, 768]) {
    test(`글자 확대 32px에서 경력·일하는 방식 글자가 잘리지 않음 ${pagePath} ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(pagePath);
      await page.addStyleTag({ content: 'html { font-size: 32px; }' });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      // 문서 전체의 가로 넘침은 보지 않는다. 640px·루트 32px의 영어 대표 프로젝트 카드 넘침은 T23 전(main)부터
      // 있던 것으로 이 검사 대상이 아니다.
      const history = page.locator(
        'section[aria-labelledby="home-history-title"] ol > li',
      );
      expect(await history.count()).toBeGreaterThan(0);
      const outside = await page.evaluate(() => {
        const found: string[] = [];
        const viewport = document.documentElement.clientWidth;
        const items = document.querySelectorAll(
          'section[aria-labelledby="home-history-title"] ol > li',
        );
        for (const item of items) {
          for (const el of item.querySelectorAll('a, span')) {
            const range = document.createRange();
            range.selectNodeContents(el);
            for (const rect of range.getClientRects()) {
              if (rect.width === 0) continue;
              if (rect.left < -0.5 || rect.right > viewport + 0.5) {
                found.push((el.textContent ?? '').trim());
                break;
              }
            }
            // 넘친 글자를 자르는 상자 안에서 가려진 경우
            if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
              found.push((el.textContent ?? '').trim());
            }
          }
        }
        return found;
      });
      expect(outside, '화면 밖으로 나간 경력 글자').toEqual([]);
      // 3칸은 좁으면 한 열로 접힌다(제목이 단어 중간에서 갈라지지 않게).
      const columns = await page
        .locator('section[aria-labelledby="home-principles-title"] ul')
        .evaluate(
          (list) =>
            getComputedStyle(list).gridTemplateColumns.split(' ').length,
        );
      expect(columns, '일하는 방식 열 수').toBe(1);
    });
  }
}

// 글자를 키운 경우 Projects 목록·상세의 본문(main)이 화면 밖으로 나가지 않아야 한다(T24 검수: 640px·루트 32px에서
// 상세 技術 값이 62px, 320px에서 이전·다음 링크가 넘쳤다). 320px·루트 32px에서는 공통 헤더(main 밖)가 T24 전부터
// 넘치므로 문서 전체가 아니라 main 안의 요소 경계를 잰다. 헤더 넘침은 이 검사 대상이 아니다.
for (const { path: pagePath } of sitePages().filter(
  (p) => p.kind === 'projects' || p.kind === 'detail',
)) {
  test(`글자 확대에서 본문이 화면 밖으로 나가지 않음 ${pagePath}`, async ({
    page,
  }) => {
    for (const [width, fontSize] of [
      [320, 24],
      [320, 32],
      [640, 32],
    ] as const) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(pagePath);
      await page.addStyleTag({ content: `html { font-size: ${fontSize}px; }` });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const outside = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        const found: string[] = [];
        for (const el of document.querySelectorAll('main *')) {
          const box = el.getBoundingClientRect();
          if (box.width === 0) continue;
          if (box.left < -0.5 || box.right > viewport + 0.5) {
            found.push(
              `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}"`,
            );
          }
        }
        return found;
      });
      expect(outside, `${width}px·루트 ${fontSize}px 화면 밖 요소`).toEqual([]);
    }
  });
}

/** CSS 변수(간격 토큰)를 px로 */
const tokenPx = (page: Page, name: string) =>
  page.evaluate((token) => {
    const root = getComputedStyle(document.documentElement);
    return parseFloat(root.getPropertyValue(token)) * parseFloat(root.fontSize);
  }, name);

const marginTop = (locator: Locator) =>
  locator.first().evaluate((el) => parseFloat(getComputedStyle(el).marginTop));

// CSS 순서 회귀(T12): 레이아웃이 BaseLayout(전역 CSS)을 화면 컴포넌트보다 먼저 import해야
// 컴포넌트 CSS Modules의 위 여백이 전역 .tag-list·.project-grid의 margin: 0보다 뒤에 놓인다.
// 기대값은 main 빌드(a048882)에서 잰 값이며, 각 CSS Module이 쓰는 간격 토큰이다.
test.describe('CSS 순서 회귀', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('About 기술 스택 첫 태그 목록의 위 여백', async ({ page }) => {
    const about = representativePages().find((p) => p.kind === 'about');
    if (!about) throw new Error('About 페이지가 없습니다.');
    await page.goto(about.path);
    const section = page.getByRole('region', {
      name: ui[about.locale].about.skills.title,
    });
    const value = await marginTop(section.locator('.tag-list'));
    // SkillStack.module.css .tags { margin-top: var(--space-3) } = 12px
    expect(value).toBe(await tokenPx(page, '--space-3'));
    expect(value).toBe(12);
  });

  // T24부터 Projects의 .project-grid는 개인 개발 카드 목록(PersonalProjects)이다.
  test('Projects 카드 목록의 위 여백', async ({ page }) => {
    const projects = representativePages().find((p) => p.kind === 'projects');
    if (!projects) throw new Error('Projects 페이지가 없습니다.');
    await page.goto(projects.path);
    // ProjectsPage.module.css .body { margin-top: var(--space-6) } = 24px
    const value = await marginTop(page.locator('main .project-grid'));
    expect(value).toBe(await tokenPx(page, '--space-6'));
    expect(value).toBe(24);
  });
});
