// Home 큰 표어의 효과(T23, docs/DESIGN.md §5 "표어 효과"). 글자 등장은 CSS(HomeMotto.module.css)가 맡고,
// 이 스크립트는 두 가지만 한다. 모두 transform만 바꾸므로 글자 크기·줄 높이·주변 배치는 그대로다.
//
// - 커서 근처 글자 늘리기: 마우스·펜 포인터에서 가까운 글자일수록 가로로 좁고 세로로 길어진다
//   (최대 가로 0.94배, 세로 1.12배, 글자 아래 끝 기준. 줄 사이·위 라벨과 겹치지 않는 크기). (hover: hover) and (pointer: fine)에서만.
//   글자 중심은 포인터가 들어올 때·스크롤·크기 변경 때만 다시 재고, 프레임마다 재지 않는다.
// - 스크롤 밀기: 표어가 화면에 있는 동안 스크롤한 만큼 줄을 좌우로 번갈아 민다(최대 화면 폭의 4%).
// reduced-motion에서는 둘 다 하지 않는다. 조건이 바뀌면 따라간다.

const motto = document.querySelector<HTMLElement>('[data-motto]');

if (motto) {
  const letters = Array.from(
    motto.querySelectorAll<HTMLElement>('[data-motto-letter]'),
  );
  const lines = Array.from(
    motto.querySelectorAll<HTMLElement>('[data-motto-line]'),
  );
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  // 커서 근처 글자 늘리기
  let centers: { x: number; y: number }[] = [];
  let stale = true;
  let pointer: { x: number; y: number } | null = null;
  let stretchFrame = 0;
  const amounts = letters.map(() => 0);

  const measure = () => {
    // transform이 걸린 상태로 재도 늘어난 만큼만 달라지므로 기준으로 충분하다(아래 끝 기준이라 가로 중심은 같다).
    centers = letters.map((letter) => {
      const rect = letter.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    });
    stale = false;
  };

  const stretch = () => {
    stretchFrame = 0;
    // 설정 변경 이벤트보다 먼저 돌아간 프레임이면 아무것도 바꾸지 않고 초기화한다.
    if (!motion.matches || !fine.matches) {
      apply();
      return;
    }
    if (stale) measure();
    const fontSize = parseFloat(getComputedStyle(motto).fontSize);
    const reach = Math.max(120, fontSize * 1.3);
    letters.forEach((letter, index) => {
      let amount = 0;
      if (pointer) {
        const center = centers[index];
        const distance = Math.hypot(pointer.x - center.x, pointer.y - center.y);
        const t = Math.max(0, 1 - distance / reach);
        amount = t * t * (3 - 2 * t);
      }
      // 거의 같은 값이면 쓰지 않는다(스타일 재계산을 줄인다).
      if (Math.abs(amount - amounts[index]) < 0.01) return;
      amounts[index] = amount;
      letter.style.transform =
        amount === 0
          ? ''
          : `scale(${(1 - 0.06 * amount).toFixed(3)}, ${(1 + 0.12 * amount).toFixed(3)})`;
    });
  };

  const scheduleStretch = () => {
    if (!stretchFrame) stretchFrame = requestAnimationFrame(stretch);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    pointer = { x: event.clientX, y: event.clientY };
    scheduleStretch();
  };
  const onPointerEnter = () => {
    stale = true;
  };
  const onPointerLeave = () => {
    pointer = null;
    scheduleStretch();
  };

  // 스크롤 밀기
  let inView = true;
  let driftFrame = 0;
  const drift = () => {
    driftFrame = 0;
    if (!motion.matches) {
      apply();
      return;
    }
    const progress = Math.min(
      1,
      Math.max(0, window.scrollY / window.innerHeight),
    );
    lines.forEach((line, index) => {
      const direction = index % 2 === 0 ? 1 : -1;
      line.style.transform =
        progress === 0
          ? ''
          : `translate3d(${(direction * progress * 4).toFixed(2)}vw, 0, 0)`;
    });
  };
  const onScroll = () => {
    stale = true;
    if (inView && !driftFrame) driftFrame = requestAnimationFrame(drift);
  };
  const onResize = () => {
    stale = true;
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) onScroll();
  });

  const reset = () => {
    cancelAnimationFrame(stretchFrame);
    cancelAnimationFrame(driftFrame);
    stretchFrame = 0;
    driftFrame = 0;
    pointer = null;
    for (const letter of letters) letter.style.transform = '';
    for (const line of lines) line.style.transform = '';
    amounts.fill(0);
  };

  const apply = () => {
    motto.removeEventListener('pointermove', onPointerMove);
    motto.removeEventListener('pointerenter', onPointerEnter);
    motto.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    observer.disconnect();
    reset();
    delete motto.dataset.live;
    delete motto.dataset.drift;
    if (!motion.matches) return;

    motto.dataset.drift = 'true';
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    observer.observe(motto);
    onScroll();

    if (fine.matches) {
      motto.dataset.live = 'true';
      motto.addEventListener('pointermove', onPointerMove);
      motto.addEventListener('pointerenter', onPointerEnter);
      motto.addEventListener('pointerleave', onPointerLeave);
    }
  };

  motion.addEventListener('change', apply);
  fine.addEventListener('change', apply);
  apply();
}
