// Home 큰 표어의 스크롤 파이프라인(T25, docs/DESIGN.md §5 "표어 효과"). 마크업은 src/components/HomeMotto.tsx.
// 진행(0~1) 하나로 세 줄을 차례로 움직인다. 모두 transform·clip-path·색만 바꾸므로 글자 크기·줄 높이·주변
// 배치는 그대로다.
//
// - 0~0.34 BUILD.: 글자 블록이 위에서 기울어진 채 떨어져 윤곽 자리에 놓인다.
// - 0.36~0.62 WITH AI: 화면 폭 띠가 왼쪽부터 덮는다(띠 안 글자는 줄 글자와 같은 자리라 지나간 곳부터 흰 글자로 바뀐다).
// - 0.66~0.92 VERIFY.: 윤곽선 글자가 왼쪽부터 하나씩 채워진다(검사 통과).
//
// 진행을 정하는 방법은 화면에 따라 다르다.
// - 스크롤 연동(PIN_QUERY, 넓고 높은 화면): 표어가 화면에 고정된 동안 아래 빈 구간을 지나는 비율. 빈 구간과 고정은
//   CSS(HomeMotto.module.css)가 처음부터 정한다. BUILD.는 들어오자마자 시간으로 진행하고(약 1.4초), WITH AI·VERIFY.는
//   빈 구간을 지나는 비율(0~1을 0.34~1에 맞춘다)로 진행한다. 위로 되돌리면 되돌아간다.
// - 그 밖(좁거나 낮은 화면): 시간으로 끝까지 한 번 진행하고 멈춘다(약 3.6초).
// reduced-motion에서는 아무것도 하지 않는다(HTML이 다 끝난 모습이다). 조건이 바뀌면 따라간다.

/** 스크롤 연동 조건. CSS의 같은 media 조건에서 scripting을 뺀 것이다. */
const PIN_QUERY =
  '(prefers-reduced-motion: no-preference) and (min-width: 64rem) and (min-height: 42rem)';

const BUILD_END = 0.34;
const AI_START = 0.36;
const AI_LENGTH = 0.26;
const VERIFY_START = 0.66;
const VERIFY_LENGTH = 0.26;
/** 시간 진행 속도(진행/ms): 스크롤 연동은 BUILD.까지 1.4초, 그 밖은 끝까지 3.6초 */
const PIN_SPEED = BUILD_END / 1400;
const TIME_SPEED = 1 / 3600;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

const stage = document.querySelector<HTMLElement>('[data-motto-stage]');
const track = document.querySelector<HTMLElement>('[data-motto-track]');

if (stage && track) {
  const blocks = Array.from(
    stage.querySelectorAll<HTMLElement>('[data-motto-block]'),
  );
  const slots = blocks.map((block) => block.previousElementSibling);
  const checks = Array.from(
    stage.querySelectorAll<HTMLElement>('[data-motto-check]'),
  );
  const counts = Array.from(
    stage.querySelectorAll<HTMLElement>('[data-motto-count]'),
  );
  const fills = Array.from(
    stage.querySelectorAll<HTMLElement>('[data-motto-fill]'),
  );
  // 띠 배경과 그 위 흰 글자. 둘 다 화면 왼쪽부터 같은 x까지 드러낸다.
  const bands = Array.from(
    stage.querySelectorAll<HTMLElement>('[data-motto-band]'),
  );
  const finals = counts.map((count) => count.textContent);
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const pin = window.matchMedia(PIN_QUERY);

  // 같은 값이면 쓰지 않는다(스타일 재계산을 줄인다).
  type Property = 'transform' | 'opacity' | 'clipPath';
  let written = new WeakMap<HTMLElement, Partial<Record<Property, string>>>();
  const writeStyle = (
    element: HTMLElement,
    property: Property,
    value: string,
  ) => {
    const values = written.get(element) ?? {};
    if (values[property] === value) return;
    values[property] = value;
    written.set(element, values);
    element.style[property] = value;
  };

  /** 띠 요소들의 왼쪽 끝(화면 기준)과 폭. 가로 위치는 세로 스크롤로 바뀌지 않으므로 크기가 바뀔 때만 잰다. */
  let boxes: { left: number; width: number }[] = [];
  let viewWidth = 0;
  const measure = () => {
    boxes = bands.map((element) => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, width: rect.width };
    });
    viewWidth = document.documentElement.clientWidth;
  };

  /** 스크롤 연동의 진행: 고정된 표어 아래 끝을 빈 구간이 지나간 비율. */
  const scrollProgress = () => {
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const anchor = top + stage.offsetHeight;
    const rect = track.getBoundingClientRect();
    if (rect.height <= 0) return 0;
    return clamp((anchor - rect.top) / rect.height);
  };

  /** build는 BUILD. 줄의 진행, progress는 나머지 두 줄의 진행(둘 다 0~1의 같은 눈금). */
  const render = (build: number, progress: number) => {
    let placed = 0;
    const step = (BUILD_END - 0.02 - 0.11) / Math.max(1, blocks.length - 1);
    blocks.forEach((block, index) => {
      const k = clamp((build - (0.02 + step * index)) / 0.11);
      if (k >= 1) placed += 1;
      const e = easeOut(k);
      const tilt = index % 2 === 0 ? -10 : 12;
      writeStyle(
        block,
        'transform',
        k >= 1
          ? 'none'
          : `translate3d(0, ${((1 - e) * -150).toFixed(1)}%, 0) rotate(${((1 - e) * tilt).toFixed(1)}deg)`,
      );
      writeStyle(block, 'opacity', Math.min(1, k * 4).toFixed(2));
      // 놓인 글자 밑 윤곽은 지운다(윤곽선 바깥 절반이 채운 글자 둘레에 비친다).
      const slot = slots[index];
      if (slot instanceof HTMLElement)
        writeStyle(slot, 'opacity', k >= 1 ? '0' : '1');
    });

    const b = easeInOut(clamp((progress - AI_START) / AI_LENGTH));
    const edge = b * viewWidth;
    bands.forEach((element, index) => {
      const box = boxes[index] ?? { left: 0, width: 0 };
      const hidden = Math.min(
        box.width,
        Math.max(0, box.left + box.width - edge),
      );
      writeStyle(
        element,
        'clipPath',
        b >= 1 ? 'none' : `inset(0 ${hidden.toFixed(1)}px 0 0)`,
      );
    });

    let passed = 0;
    const gap = (VERIFY_LENGTH - 0.02) / Math.max(1, checks.length - 1);
    checks.forEach((check, index) => {
      const ok = progress >= VERIFY_START + 0.02 + gap * index;
      if (ok) passed += 1;
      check.toggleAttribute('data-pass', ok);
    });

    const phases = [
      clamp(build / BUILD_END),
      b,
      clamp((progress - VERIFY_START) / VERIFY_LENGTH),
    ];
    const labels = [
      `${String(placed)}/${String(blocks.length)}`,
      `${String(Math.round(b * 100))}%`,
      `${String(passed)}/${String(checks.length)}`,
    ];
    fills.forEach((fill, index) => {
      writeStyle(fill, 'transform', `scaleX(${phases[index].toFixed(3)})`);
    });
    counts.forEach((count, index) => {
      if (count.textContent !== labels[index])
        count.textContent = labels[index];
    });
  };

  let intro = 0;
  let last = 0;
  let frame = 0;
  const tick = (now: number) => {
    frame = 0;
    // 설정 변경 이벤트보다 먼저 돌아간 프레임이면 아무것도 바꾸지 않는다.
    if (!motion.matches) return;
    const pinned = pin.matches;
    const target = pinned ? BUILD_END : 1;
    const speed = pinned ? PIN_SPEED : TIME_SPEED;
    const elapsed = last ? Math.min(64, now - last) : 16;
    last = now;
    if (intro < target) intro = Math.min(target, intro + elapsed * speed);
    // 스크롤 연동에서는 BUILD.는 시간으로, 나머지 두 줄은 고정 구간을 지나는 비율로 진행한다.
    render(
      intro,
      pinned ? BUILD_END + (1 - BUILD_END) * scrollProgress() : intro,
    );
    if (intro < target) frame = requestAnimationFrame(tick);
    else last = 0;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const onResize = () => {
    measure();
    schedule();
  };

  const reset = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    written = new WeakMap();
    delete stage.dataset.run;
    for (const block of blocks) {
      block.style.transform = '';
      block.style.opacity = '';
    }
    for (const slot of slots) {
      if (slot instanceof HTMLElement) slot.style.opacity = '';
    }
    for (const element of bands) element.style.clipPath = '';
    for (const fill of fills) fill.style.transform = '';
    for (const check of checks) check.removeAttribute('data-pass');
    counts.forEach((count, index) => {
      count.textContent = finals[index];
    });
  };

  const apply = () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', onResize);
    if (!motion.matches) {
      intro = 0;
      reset();
      return;
    }
    measure();
    stage.dataset.run = 'true';
    if (pin.matches)
      window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    schedule();
  };

  // 글꼴이 바뀌면 띠 위치가 몇 px 달라질 수 있으므로 다시 잰다.
  void document.fonts.ready.then(onResize);
  motion.addEventListener('change', apply);
  pin.addEventListener('change', apply);
  apply();
}
