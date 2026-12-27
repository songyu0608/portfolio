// Home 맨 위 점 이름(T23, docs/DESIGN.md §5 "점 이름"). [data-name-field] 안의 로마자 이름을 같은
// 자리에 점으로 다시 그린다. 글자 위치는 DOM에서 글자마다 잰 값을 써서(자간·글꼴 대체 포함) 글자와
// 점이 겹친다. 캔버스를 그린 뒤에만 data-ready로 글자를 숨기므로, JS가 없거나 여기서 실패하면 글자가 남는다.
//
// - 등장: 점이 왼쪽부터 차례로 흩어진 자리에서 제자리로 모인다(약 1.2초). 다 모이면 그리기를 멈춘다.
// - 커서: 마우스·펜 포인터 근처 점이 밀려났다가 돌아온다.
// - reduced-motion: 등장·커서 반응 없이 제자리 점만 그린다.
// - 색: 상자의 color(--color-text)와 --color-accent. 테마가 바뀌면 다시 읽는다.

interface Dot {
  /** 제자리(캔버스 CSS px) */
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 등장 시작까지 남은 프레임 */
  wait: number;
  accent: boolean;
}

const field = document.querySelector<HTMLElement>('[data-name-field]');
const text = field?.querySelector<HTMLElement>('[data-name-text]');
const canvas = field?.querySelector<HTMLCanvasElement>('[data-name-canvas]');

if (field && text && canvas) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');

  let dots: Dot[] = [];
  let dotSize = 1;
  /** 캔버스가 글자 상자보다 위·왼쪽으로 넓은 만큼(CSS px) */
  let bleed = 0;
  let colors = { text: '#000', accent: '#00f' };
  let pointer: { x: number; y: number } | null = null;
  let radius = 80;
  let frame = 0;
  let visible = true;
  let size = { width: 0, height: 0 };

  const readColors = () => {
    const style = getComputedStyle(field);
    colors = {
      text: style.color,
      accent: style.getPropertyValue('--color-accent').trim() || style.color,
    };
  };

  const draw = () => {
    if (!ctx) return;
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const accent of [false, true]) {
      ctx.fillStyle = accent ? colors.accent : colors.text;
      ctx.beginPath();
      for (const dot of dots) {
        if (dot.accent !== accent) continue;
        ctx.moveTo(dot.x + dotSize, dot.y);
        ctx.arc(dot.x, dot.y, dotSize, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  };

  /** draw()가 실패하면(캔버스 오류) 글자로 되돌린다. */
  const paint = () => {
    try {
      draw();
    } catch {
      fallback();
    }
  };

  /** 모션 설정을 반영한다. reduce면 예약된 프레임과 포인터를 지우고 제자리 점으로 되돌린다.
   *  변경 이벤트와, 이벤트보다 먼저 돌아간 프레임(step) 양쪽에서 부른다. */
  const syncMotion = () => {
    field.dataset.motion = reduce.matches ? 'off' : 'on';
    if (!reduce.matches) return;
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    for (const dot of dots) {
      dot.x = dot.hx;
      dot.y = dot.hy;
      dot.vx = 0;
      dot.vy = 0;
      dot.wait = 0;
    }
    paint();
  };

  const step = () => {
    frame = 0;
    if (reduce.matches) {
      syncMotion();
      return;
    }
    let moving = false;
    for (const dot of dots) {
      if (dot.wait > 0) {
        dot.wait -= 1;
        moving = true;
        continue;
      }
      if (pointer) {
        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < radius && distance > 0.01) {
          const force = (1 - distance / radius) ** 2 * 2.4;
          dot.vx += (dx / distance) * force;
          dot.vy += (dy / distance) * force;
        }
      }
      dot.vx = (dot.vx + (dot.hx - dot.x) * 0.05) * 0.84;
      dot.vy = (dot.vy + (dot.hy - dot.y) * 0.05) * 0.84;
      dot.x += dot.vx;
      dot.y += dot.vy;
      // 포인터가 멈춰 있으면 밀려난 자리에서 멈춘 것도 안정으로 본다(같은 그림을 계속 그리지 않게).
      const speed = Math.abs(dot.vx) + Math.abs(dot.vy);
      const offset = Math.abs(dot.hx - dot.x) + Math.abs(dot.hy - dot.y);
      if (speed > 0.02 || (!pointer && offset > 0.1)) {
        moving = true;
      } else if (!pointer) {
        dot.x = dot.hx;
        dot.y = dot.hy;
      }
    }
    paint();
    // 안정되면 멈춘다. 포인터가 다시 움직이거나 나가면 schedule()로 다시 시작한다.
    if (moving) schedule();
  };

  /** 점을 그릴 수 없으면 캔버스를 비우고 글자를 다시 보인다(JS가 없을 때와 같은 상태). */
  const fallback = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    dots = [];
    canvas.width = 0;
    canvas.height = 0;
    delete field.dataset.ready;
  };

  const schedule = () => {
    if (!frame && visible && !reduce.matches) {
      frame = requestAnimationFrame(step);
    }
  };

  /** 글자를 글자마다 잰 자리에 그려 점 자리를 뽑는다. 실패하면 글자로 되돌린다. */
  const build = (intro: boolean) => {
    try {
      if (!sampleDots(intro)) {
        fallback();
        return;
      }
      readColors();
      draw();
    } catch {
      fallback();
      return;
    }
    // 그리기에 성공한 뒤에만 글자를 숨긴다.
    field.dataset.ready = 'true';
    schedule();
  };

  /** 점 자리를 뽑아 dots에 넣는다. 뽑은 점이 없거나 샘플 캔버스를 쓸 수 없으면 false. */
  const sampleDots = (intro: boolean) => {
    if (!ctx) return false;
    const box = field.getBoundingClientRect();
    const style = getComputedStyle(text);
    const fontSize = parseFloat(style.fontSize);
    bleed = fontSize * 0.3;
    size = { width: box.width, height: box.height };
    const cssWidth = Math.ceil(box.width + bleed * 2);
    const cssHeight = Math.ceil(box.height + bleed * 2);
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssWidth * ratio);
    canvas.height = Math.round(cssHeight * ratio);

    // 1배 크기 캔버스에 글자를 그려 채워진 칸을 고른다.
    const sample = document.createElement('canvas');
    sample.width = cssWidth;
    sample.height = cssHeight;
    const sctx = sample.getContext('2d', { willReadFrequently: true });
    if (!sctx) return false;
    sctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    sctx.textBaseline = 'alphabetic';
    sctx.fillStyle = '#000';
    const range = document.createRange();
    const node = text.firstChild;
    const content = node?.textContent ?? '';
    for (let index = 0; index < content.length; index += 1) {
      const char = content[index];
      if (!node || char.trim() === '') continue;
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const rect = range.getBoundingClientRect();
      const metrics = sctx.measureText(char);
      const ascent = metrics.fontBoundingBoxAscent || fontSize * 0.8;
      const descent = metrics.fontBoundingBoxDescent || fontSize * 0.2;
      const baseline =
        rect.top -
        box.top +
        bleed +
        (rect.height * ascent) / (ascent + descent);
      sctx.fillText(char, rect.left - box.left + bleed, baseline);
    }

    const gap = Math.max(3, Math.round(fontSize / 26));
    dotSize = gap * 0.36;
    radius = Math.max(60, fontSize * 0.75);
    const pixels = sctx.getImageData(0, 0, cssWidth, cssHeight).data;
    const next: Dot[] = [];
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let y = gap / 2; y < cssHeight; y += gap) {
      for (let x = gap / 2; x < cssWidth; x += gap) {
        const alpha =
          pixels[(Math.floor(y) * cssWidth + Math.floor(x)) * 4 + 3];
        if (alpha < 128) continue;
        const angle = random() * Math.PI * 2;
        const spread = intro ? fontSize * (0.25 + random() * 0.45) : 0;
        next.push({
          hx: x,
          hy: y,
          x: x + Math.cos(angle) * spread,
          y: y + Math.sin(angle) * spread,
          vx: 0,
          vy: 0,
          // 왼쪽 끝에서 오른쪽 끝까지 약 0.5초(30프레임)에 걸쳐 차례로 출발한다.
          wait: intro ? Math.round((x / cssWidth) * 30) : 0,
          accent: random() < 0.04,
        });
      }
    }
    dots = next;
    return next.length > 0;
  };

  const start = () => {
    build(!reduce.matches);
    syncMotion();

    field.addEventListener('pointermove', (event) => {
      if (reduce.matches || event.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      schedule();
    });
    field.addEventListener('pointerleave', () => {
      pointer = null;
      schedule();
    });

    // 크기가 바뀌면(화면 회전·창 크기·글자 간격 설정으로 줄바꿈) 점 자리를 다시 뽑는다. 등장은 다시 하지 않는다.
    let resizeTimer = 0;
    new ResizeObserver(() => {
      const box = field.getBoundingClientRect();
      if (
        Math.abs(box.width - size.width) < 1 &&
        Math.abs(box.height - size.height) < 1
      )
        return;
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => build(false), 150);
    }).observe(field);

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(field);

    // 테마 버튼(themechange)과 시스템 색 설정 변경 모두 다시 칠한다. 이전 그리기가 실패해 글자로
    // 돌아가 있으면 점 자리부터 다시 뽑는다.
    const recolor = () => {
      if (!field.dataset.ready) {
        build(false);
        return;
      }
      readColors();
      paint();
    };
    document.addEventListener('themechange', () =>
      requestAnimationFrame(recolor),
    );
    window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', () => requestAnimationFrame(recolor));
    reduce.addEventListener('change', syncMotion);
  };

  if (ctx) {
    // 글꼴이 바뀐 뒤의 글자 자리로 점을 뽑는다. 첫 그리기는 페이지가 한가할 때로 미뤄 첫 화면을 막지 않는다.
    const idle =
      window.requestIdleCallback ??
      ((callback: () => void) => window.setTimeout(callback, 1));
    void document.fonts.ready.then(() => idle(start, { timeout: 600 }));
  }
}
