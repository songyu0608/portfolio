// 2-8 reduced-motion(T15, docs/DESIGN.md §3 공통 구현 규칙). 장식 효과(T21 기술 띠, T23 점 이름, T25 표어 포함)가 reduce에서 꺼지는지 본다.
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

    test(`Home 표어 스크롤 파이프라인이 ${on ? '동작한다' : '꺼진다'}`, async ({
      page,
    }) => {
      // 기본 화면(1280×720)은 스크롤 연동 조건(넓이 64rem·높이 42rem 이상)에 든다(T25).
      await page.goto(pageOf('home').path, { waitUntil: 'networkidle' });
      const stage = page.locator('[data-motto-stage]');
      const band = stage.locator('[data-motto-band]').first();
      const checks = stage.locator('[data-motto-check]');
      const track = page.locator('[data-motto-track]');
      const clip = () => band.evaluate((el) => el.style.clipPath);
      const passed = () =>
        checks.evaluateAll(
          (items) =>
            items.filter((item) => item.hasAttribute('data-pass')).length,
        );
      const total = await checks.count();
      const scrollTrack = (ratio: number) =>
        track.evaluate((el, value) => {
          const rect = el.getBoundingClientRect();
          const stageBox =
            document.querySelector<HTMLElement>('[data-motto-stage]');
          const top = stageBox
            ? parseFloat(getComputedStyle(stageBox).top) || 0
            : 0;
          const anchor = top + (stageBox?.offsetHeight ?? 0);
          window.scrollTo(
            0,
            window.scrollY + rect.top - anchor + rect.height * value,
          );
        }, ratio);

      if (on) {
        await expect(stage).toHaveAttribute('data-run', 'true');
        await expect(track).toBeVisible();
        // 고정 구간에 들어가기 전에는 띠가 덮지 않고 VERIFY.는 통과 전이다.
        await expect.poll(clip).toContain('inset(');
        expect(await passed()).toBe(0);
        await scrollTrack(1);
        await expect.poll(clip).toBe('none');
        await expect.poll(passed).toBe(total);
        // 위로 되돌리면 되돌아간다.
        await scrollTrack(0);
        await expect.poll(clip).toContain('inset(');
        await expect.poll(passed).toBe(0);
      } else {
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        await expect(stage).not.toHaveAttribute('data-run', /.*/);
        await expect(track).toBeHidden();
        await expect(band).toHaveCSS('clip-path', 'none');
        expect(await clip()).toBe('');
        // 다 끝난 모습: VERIFY. 글자가 채워져 있다.
        await expect(checks.first()).not.toHaveCSS('color', 'rgba(0, 0, 0, 0)');
      }
      // 띠는 화면 폭보다 넓지만 가로 스크롤이 생기지 않는다.
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
    });

    test(`Home 표어가 좁은 화면에서 ${on ? '시간으로 끝까지 진행한다' : '움직이지 않는다'}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(pageOf('home').path, { waitUntil: 'networkidle' });
      const stage = page.locator('[data-motto-stage]');
      const band = stage.locator('[data-motto-band]').first();
      const checks = stage.locator('[data-motto-check]');
      // 좁은 화면은 고정하지 않으므로 빈 구간·진행 표시가 없다.
      await expect(page.locator('[data-motto-track]')).toBeHidden();
      await expect(stage).not.toHaveCSS('position', 'sticky');
      if (on) {
        await expect(stage).toHaveAttribute('data-run', 'true');
        // 약 3.6초에 끝난다.
        await expect
          .poll(() => band.evaluate((el) => el.style.clipPath), {
            timeout: 8000,
          })
          .toBe('none');
        await expect(checks.last()).toHaveAttribute('data-pass', '');
      } else {
        await expect(stage).not.toHaveAttribute('data-run', /.*/);
      }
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
      const stage = page.locator('[data-motto-stage]');
      await expect(stage).toHaveAttribute('data-run', 'true');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.mouse.move(0, 0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(field).toHaveAttribute('data-motion', 'off');
      // 표어는 다 끝난 모습으로 돌아가고 고정·빈 구간이 없어진다.
      await expect(stage).not.toHaveAttribute('data-run', /.*/);
      await expect(page.locator('[data-motto-track]')).toBeHidden();
      await expect
        .poll(() =>
          stage
            .locator('[data-motto-block]')
            .first()
            .evaluate((el) => el.style.transform),
        )
        .toBe('');
      await expect(stage.locator('[data-motto-band]').first()).toHaveCSS(
        'clip-path',
        'none',
      );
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

      test('Home 표어는 다 끝난 모습이고 고정하지 않는다', async ({ page }) => {
        await page.goto(pageOf('home').path);
        const stage = page.locator('[data-motto-stage]');
        await expect(stage).not.toHaveCSS('position', 'sticky');
        await expect(page.locator('[data-motto-track]')).toBeHidden();
        await expect(stage.locator('[data-motto-band]').first()).toHaveCSS(
          'clip-path',
          'none',
        );
        await expect(stage.locator('[data-motto-block]').first()).toHaveCSS(
          'opacity',
          '1',
        );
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

    test(`진행 중 프로젝트의 기간 막대 점이 ${on ? '퍼진다' : '멈춘다'}`, async ({
      page,
    }) => {
      // T24: 끝이 없는 기간(現在)의 막대 끝 점은 장식 애니메이션이다. 카드 틸트(T08)를 대체했다.
      await page.goto(pageOf('projects').path, { waitUntil: 'networkidle' });
      const ongoing = page.locator('[data-project-timeline] [data-ongoing]');
      test.skip(
        (await ongoing.count()) === 0,
        '진행 중(끝이 없는 기간) 프로젝트가 없다.',
      );
      const names = await animationNames(page);
      expect(names.some((name) => name.includes('timeline-now'))).toBe(on);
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
      const link = page.locator('article[data-project] h3 a').first();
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
