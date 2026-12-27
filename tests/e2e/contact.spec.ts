// 2-5 메일 복사 버튼(T07, Home 연락 띠 T21). 메일 주소는 빌드 결과(commands.json, Contact와 같은 콘텐츠)에서 읽는다.
// 버튼 문구는 그대로이고 결과는 보이는 role="status"에 나온다(WCAG 2.5.3, docs/DESIGN.md §8).
import { expect, test } from '@playwright/test';
import {
  commandData,
  kindOf,
  localeOf,
  sitemapPaths,
  ui,
} from './support/site';

for (const pagePath of sitemapPaths().filter((p) =>
  ['contact', 'home'].includes(kindOf(p)),
)) {
  const locale = localeOf(pagePath);
  const text = ui[locale].contact.copy;
  const { address } = commandData(locale).contact.email;

  test(`메일 주소 복사 ${pagePath}`, async ({ page, context, browserName }) => {
    // 클립보드 권한 처리는 엔진마다 달라 값은 Chromium에서만 읽는다(T15 2-5).
    if (browserName === 'chromium') {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    }
    await page.goto(pagePath);
    const button = page.getByRole('button', { name: text.name });
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('data-copy', address);
    const status = page
      .locator('[data-copy-area]')
      .filter({ has: button })
      .getByRole('status');
    await expect(status).toHaveText('');
    await expect(button).toHaveText(text.label);

    await button.click();
    if (browserName === 'chromium') {
      await expect(status).toHaveText(text.done);
      await expect(status).toBeVisible();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        address,
      );
    } else {
      await expect(status).not.toHaveText('');
      expect([text.done, text.failed]).toContain(await status.textContent());
    }
    // 보이는 문구와 접근 가능한 이름은 결과와 관계없이 그대로다.
    await expect(button).toHaveText(text.label);
    await expect(button).toHaveAccessibleName(text.name);
    // 2초 뒤 결과 문구를 비운다.
    await expect(status).toHaveText('', { timeout: 5000 });
  });
}

// 결과 문구가 나타나도 버튼이 움직이지 않는다(T21 재검토). 화면 아래 끝 가까이에 버튼을 두고 눌러,
// 성공·실패 모두 버튼과 결과 문구가 화면 안에 그대로 보이는지 본다. 클립보드 결과는 엔진마다 다르므로 모의한다.
for (const pagePath of sitemapPaths().filter((p) =>
  ['contact', 'home'].includes(kindOf(p)),
)) {
  const text = ui[localeOf(pagePath)].contact.copy;
  for (const result of ['done', 'failed'] as const) {
    // 기존 클릭 검사에 T22의 실제 모바일 높이와 키보드·다크 모드 조건을 더한다.
    for (const [width, height, fontSize, input] of [
      [375, 800, 16, 'click'],
      [1024, 800, 16, 'click'],
      [1280, 800, 16, 'click'],
      [320, 800, 24, 'click'],
      [375, 800, 32, 'click'],
      [320, 568, 24, 'keyboard'],
      [375, 667, 32, 'keyboard'],
    ] as const) {
      test(`복사 ${result} 뒤 버튼 위치 유지 ${pagePath} ${width}×${height} 글꼴 ${fontSize}px ${input}`, async ({
        page,
      }) => {
        await page.addInitScript((ok) => {
          Object.defineProperty(navigator.clipboard, 'writeText', {
            value: () =>
              ok ? Promise.resolve() : Promise.reject(new Error('mock')),
          });
        }, result === 'done');
        await page.setViewportSize({ width, height });
        if (input === 'keyboard')
          await page.emulateMedia({ colorScheme: 'dark' });
        await page.goto(pagePath);
        if (fontSize !== 16) {
          await page.addStyleTag({
            content: `html { font-size: ${fontSize}px; }`,
          });
        }
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const button = page.getByRole('button', { name: text.name });
        const area = page.locator('[data-copy-area]').filter({ has: button });
        // 주소·결과 문구·버튼이 연락 칸(Contact 카드 항목, Home DIRECT 칸) 밖으로 나가지 않는다.
        const outside = () =>
          area.evaluate((el) => {
            const box = (el.closest('li') ?? el).getBoundingClientRect();
            const parts = [
              ...el.querySelectorAll('[data-copy], [data-copy-status]'),
              ...(el.closest('li') ?? el).querySelectorAll(
                'a[href^="mailto:"]',
              ),
            ];
            return parts
              .map((part) => part.getBoundingClientRect())
              .filter(
                (rect) =>
                  rect.width > 0 &&
                  (rect.left < box.left - 0.5 || rect.right > box.right + 0.5),
              ).length;
          });
        const status = area.getByRole('status');
        await expect(button).toBeVisible();
        if (input === 'keyboard') await button.focus();
        // 버튼 아래 끝이 화면 아래 끝에서 10px 위에 오게 스크롤한다.
        await button.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          window.scrollBy(0, rect.bottom - (window.innerHeight - 10));
        });
        expect(await outside(), '칸 밖으로 나간 요소').toBe(0);
        const before = await button.boundingBox();
        if (input === 'keyboard') await page.keyboard.press('Enter');
        else await button.click();
        await expect(status).toHaveText(text[result]);

        // 화면 안에 들어올 때까지 재시도하면 2초 뒤 초기화된 위치에서 통과할 수 있다.
        // 안내가 표시된 순간의 문구, 버튼 위치, 안내 경계를 한 번에 읽는다.
        const after = await area.evaluate((el) => {
          const button = el.querySelector('[data-copy]')!;
          const status = el.querySelector('[data-copy-status]')!;
          const { x, y } = button.getBoundingClientRect();
          const { top, bottom } = status.getBoundingClientRect();
          return { x, y, top, bottom, text: status.textContent };
        });
        expect(after.text).toBe(text[result]);
        expect(after.y).toBeCloseTo(before!.y, 0);
        expect(after.x).toBeCloseTo(before!.x, 0);
        expect(after.top).toBeGreaterThanOrEqual(0);
        expect(after.bottom).toBeLessThanOrEqual(height);
        await expect(button).toBeInViewport({ ratio: 1 });
        await expect(status).toBeInViewport({ ratio: 1 });
        expect(await outside(), '결과 뒤 칸 밖으로 나간 요소').toBe(0);
      });
    }
  }
}
