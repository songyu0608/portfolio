// 2-8 reduced-motion(T15, docs/DESIGN.md §3 공통 구현 규칙). 장식 효과(T21 기술 띠, T23 표어·점 이름 포함)가 reduce에서 꺼지는지 본다.
// 같은 검사를 no-preference로도 돌려 그 조건에서는 효과가 실제로 동작함을 확인한다(빈 검사 방지).
// cross-document View Transitions·scroll-driven animation을 지원하는 Chromium에서만 돌린다.
import { expect, test, type Page } from '@playwright/test';
import { paletteDialog, openPalette } from './support/command-ui';
import { representativePages } from './support/site';

const pageOf = (kind: string) => {
  const found = representativePages().find((p) => p.kind === kind);
  if (!found) throw new Error(`${kind} 페이지가 없습니다.`);
  return found;
};

/** 실행 중인 CSS 애니메이션 이름(CSS Modules가 붙인 접두어·접미어 포함) */
const animationNames = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .map((animation) =>
        animation instanceof CSSAnimation ? animation.animationName : '',
      ),
  );

for (const mode of ['reduce', 'no-preference'] as const) {
  const on = mode === 'no-preference';

  test.describe(`reducedMotion ${mode}`, () => {
    test.use({ reducedMotion: mode });

    test(`Home 한 줄 소개 디코딩이 ${on ? '동작한다' : '꺼진다'}`, async ({
      page,
    }) => {
      // 디코딩은 1초 안에 끝나므로 겹침 요소가 한 번이라도 붙었는지 처음부터 지켜본다.
      await page.addInitScript(() => {
        const state = { decoded: false, isolated: false };
        Object.assign(window, { __motion: state });
        new MutationObserver((records) => {
          for (const record of records) {
            for (const node of record.addedNodes) {
              if (node instanceof Element && node.matches('.decode-overlay')) {
                state.decoded = true;
                // 일본어 원문은 inline, 장식용 복제 문절만 독립된 상자를 만든다.
                const copies = node.querySelectorAll(':scope > span > span');
                state.isolated =
                  node.getAttribute('aria-hidden') === 'true' &&
                  copies.length > 0 &&
                  Array.from(copies).every(
                    (copy) => getComputedStyle(copy).display === 'inline-block',
                  );
              }
            }
          }
        }).observe(document, { childList: true, subtree: true });
      });
      const home = pageOf('home');
      await page.goto(home.path, { waitUntil: 'networkidle' });
      await expect(page.locator('[data-decode]')).toHaveCount(1);
      const motion = await page.evaluate(
        () =>
          (
            window as unknown as {
              __motion: { decoded: boolean; isolated: boolean };
            }
          ).__motion,
      );
      expect(motion).toEqual({ decoded: on, isolated: on });
      // 끝난 뒤에는 겹침 요소가 남지 않는다.
      await expect(page.locator('.decode-overlay')).toHaveCount(0);
      await expect(
        page.locator('[data-decode] > span > span').first(),
      ).toHaveCSS('display', 'inline');
    });

    test(`Home 기술 띠가 ${on ? '흐르고 버튼으로 멈춘다' : '흐르지 않는다'}`, async ({
      page,
    }) => {
      await page.goto(pageOf('home').path, { waitUntil: 'networkidle' });
      const marquee = page.locator('[data-marquee]');
      const pause = page.locator('[data-marquee-toggle]');
      const copies = marquee.locator(':scope > ul');
      const running = async () =>
        (await animationNames(page)).some((name) => name.includes('marquee'));
      // 스크립트가 버튼을 연결한 뒤에만 흐름을 켠다.
      await expect(marquee).toHaveAttribute('data-animate', 'true');
      expect(await running()).toBe(on);
      if (!on) {
        await expect(pause).toBeHidden();
        await expect(copies.nth(1)).toBeHidden();
        return;
      }
      await expect(pause).toBeVisible();
      await expect(copies.nth(1)).toBeVisible();
      await pause.click();
      await expect(pause).toHaveAttribute('aria-pressed', 'true');
      expect(await running()).toBe(false);
      // 멈추면 전체 목록을 펼친다.
      await expect(copies.nth(1)).toBeHidden();
      await pause.click();
      await expect(pause).toHaveAttribute('aria-pressed', 'false');
      expect(await running()).toBe(true);
    });

    test(`Home 표어 효과(등장·커서 늘리기·스크롤 밀기)가 ${on ? '동작한다' : '꺼진다'}`, async ({
      page,
    }) => {
      await page.goto(pageOf('home').path, { waitUntil: 'networkidle' });
      const motto = page.locator('[data-motto]');
      const letter = motto.locator('[data-motto-letter]').first();
      // 등장 애니메이션은 끝난 뒤에도 계산된 animation-name이 남는다.
      const intro = await letter.evaluate(
        (el) => getComputedStyle(el).animationName,
      );
      if (on) expect(intro).toContain('letter-in');
      else expect(intro).toBe('none');

      const box = await letter.boundingBox();
      if (!box) throw new Error('표어 글자가 보이지 않습니다.');
      await page.mouse.move(box.x - 40, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
        steps: 4,
      });
      const transform = () => letter.evaluate((el) => el.style.transform);
      if (on) {
        await expect(motto).toHaveAttribute('data-live', 'true');
        await expect.poll(transform).toContain('scale(');
      } else {
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        await expect(motto).not.toHaveAttribute('data-live', /.*/);
        expect(await transform()).toBe('');
      }

      await page.mouse.move(0, 0);
      await page.evaluate(() => window.scrollTo(0, 300));
      const line = motto.locator('[data-motto-line]').first();
      const shift = () => line.evaluate((el) => el.style.transform);
      if (on) {
        await expect.poll(shift).toContain('translate3d(');
      } else {
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        expect(await shift()).toBe('');
      }
      // 밀어도 가로 스크롤이 생기지 않는다.
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
    });

    test(`Home 점 이름이 그려지고 등장이 ${on ? '동작한다' : '꺼진다'}`, async ({
      page,
    }) => {
      await page.goto(pageOf('home').path, { waitUntil: 'networkidle' });
      const field = page.locator('[data-name-field]');
      // 두 조건 모두 캔버스에 점을 그리고 글자를 숨긴다. 차이는 움직임뿐이다.
      await expect(field).toHaveAttribute('data-ready', 'true');
      await expect(field).toHaveAttribute('data-motion', on ? 'on' : 'off');
      await expect(field.locator('[data-name-text]')).toHaveCSS(
        'visibility',
        'hidden',
      );
      const painted = await field
        .locator('[data-name-canvas]')
        .evaluate((canvas: HTMLCanvasElement) => {
          const context = canvas.getContext('2d');
          if (!context) return 0;
          const { data } = context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height,
          );
          let count = 0;
          for (let index = 3; index < data.length; index += 4) {
            if (data[index] > 0) count += 1;
          }
          return count;
        });
      expect(painted).toBeGreaterThan(0);
    });

    test('Home 실행 중 reduce로 바꾸면 점 이름·표어가 제자리로 돌아온다', async ({
      page,
    }) => {
      // 이 검사는 no-preference에서 시작해 도중에 reduce로 바꾼다(두 조건 모두 같은 내용).
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(pageOf('home').path, { waitUntil: 'networkidle' });
      const field = page.locator('[data-name-field]');
      await expect(field).toHaveAttribute('data-motion', 'on');
      const box = await field.boundingBox();
      if (!box) throw new Error('점 이름이 보이지 않습니다.');
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, {
        steps: 4,
      });
      await page.evaluate(() => window.scrollTo(0, 300));
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.mouse.move(0, 0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(field).toHaveAttribute('data-motion', 'off');
      const line = page.locator('[data-motto-line]').first();
      await expect
        .poll(() => line.evaluate((el) => el.style.transform))
        .toBe('');
    });

    test('Home 점 이름을 그릴 수 없으면 글자로 되돌린다', async ({ page }) => {
      // 픽셀 읽기가 실패하는 환경(캔버스 지문 차단 등)을 흉내 낸다.
      await page.addInitScript(() => {
        CanvasRenderingContext2D.prototype.getImageData = () => {
          throw new DOMException('blocked', 'SecurityError');
        };
      });
      await page.goto(pageOf('home').path, { waitUntil: 'networkidle' });
      const field = page.locator('[data-name-field]');
      await expect(field).toHaveAttribute('data-motion', on ? 'on' : 'off');
      await expect(field).not.toHaveAttribute('data-ready', /.*/);
      await expect(field.locator('[data-name-text]')).toHaveCSS(
        'visibility',
        'visible',
      );
      expect(
        await field
          .locator('[data-name-canvas]')
          .evaluate((canvas: HTMLCanvasElement) => canvas.width),
      ).toBe(0);
    });

    test.describe('JS 없음', () => {
      test.use({ javaScriptEnabled: false });

      test('Home 기술 띠가 흐르지 않는다', async ({ page }) => {
        await page.goto(pageOf('home').path);
        const marquee = page.locator('[data-marquee]');
        await expect(marquee).not.toHaveAttribute('data-animate', /.*/);
        await expect(marquee).toHaveCSS('animation-name', 'none');
        await expect(page.locator('[data-marquee-toggle]')).toBeHidden();
        await expect(marquee.locator(':scope > ul').nth(1)).toBeHidden();
      });

      test('Home 점 이름은 글자 그대로 보인다', async ({ page }) => {
        await page.goto(pageOf('home').path);
        const field = page.locator('[data-name-field]');
        await expect(field).not.toHaveAttribute('data-ready', /.*/);
        await expect(field.locator('[data-name-text]')).toHaveCSS(
          'visibility',
          'visible',
        );
      });
    });

    test(`프로젝트 카드 틸트가 ${on ? '동작한다' : '꺼진다'}`, async ({
      page,
    }) => {
      await page.goto(pageOf('projects').path, { waitUntil: 'networkidle' });
      const card = page.locator('[data-tilt]').first();
      const box = await card.boundingBox();
      if (!box) throw new Error('카드가 보이지 않습니다.');
      await page.mouse.move(
        box.x + box.width * 0.25,
        box.y + box.height * 0.25,
      );
      await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2, {
        steps: 4,
      });
      if (on) {
        await expect(card).toHaveClass(/\bis-tilting\b/);
        await expect
          .poll(() => card.evaluate((el) => getComputedStyle(el).transform))
          .not.toBe('none');
      } else {
        // 틸트 스크립트가 등록되지 않으므로 다음 프레임 뒤에도 클래스가 붙지 않는다.
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        await expect(card).not.toHaveClass(/\bis-tilting\b/);
        expect(
          await card.evaluate((el) => getComputedStyle(el).transform),
        ).toBe('none');
      }
    });

    test(`카드 → 상세 전환이 ${on ? '동작한다' : '꺼진다'}`, async ({
      page,
    }) => {
      // 이동한 문서가 View Transition으로 나타났는지 pagereveal 이벤트로 기록한다.
      await page.addInitScript(() => {
        window.addEventListener('pagereveal', (event) => {
          const transition = (event as Event & { viewTransition: unknown })
            .viewTransition;
          sessionStorage.setItem(
            't15-view-transition',
            String(Boolean(transition)),
          );
        });
      });
      await page.goto(pageOf('projects').path, { waitUntil: 'networkidle' });
      const link = page.locator('[data-tilt] a').first();
      const href = await link.getAttribute('href');
      await link.click();
      await expect(page).toHaveURL(href ?? '');
      await expect
        .poll(() =>
          page.evaluate(() => sessionStorage.getItem('t15-view-transition')),
        )
        .toBe(String(on));
    });

    test(`About 타임라인 스크롤 강조가 ${on ? '동작한다' : '꺼진다'}`, async ({
      page,
    }) => {
      await page.goto(pageOf('about').path, { waitUntil: 'networkidle' });
      const timeline = page.locator('main ol').first();
      const entries = timeline.locator(':scope > li');
      await expect(entries.first()).toBeVisible();

      // 경력이 한 건이면 연결선이 없다. 실제 콘텐츠는 그대로 두고, 테스트
      // 문서에서만 항목을 복제해 연결선의 모션이 켜지고 꺼지는지 확인한다.
      if ((await entries.count()) === 1) {
        expect(await animationNames(page)).not.toEqual(
          expect.arrayContaining([
            expect.stringContaining('timeline-line-fill'),
          ]),
        );
        await timeline.evaluate((element) => {
          const entry = element.firstElementChild;
          if (entry) element.append(entry.cloneNode(true));
        });
        await expect(entries).toHaveCount(2);
      }

      if (on) {
        await expect
          .poll(() => animationNames(page))
          .toEqual(
            expect.arrayContaining([
              expect.stringContaining('timeline-line-fill'),
            ]),
          );
      } else {
        const names = (await animationNames(page)).filter((name) =>
          name.includes('timeline'),
        );
        expect(names).toEqual([]);
      }
    });

    test(`명령 팔레트 열림 애니메이션이 ${on ? '동작한다' : '꺼진다'}`, async ({
      page,
    }) => {
      const home = pageOf('home');
      await page.goto(home.path, { waitUntil: 'networkidle' });
      await openPalette(page, home.locale);
      const name = await paletteDialog(page, home.locale).evaluate(
        (el) => getComputedStyle(el).animationName,
      );
      if (on) expect(name).toContain('command-dialog-in');
      else expect(name).toBe('none');
    });
  });
}
