// Home 기술 띠의 일시정지 버튼(T21, docs/DESIGN.md §5). 자동으로 5초 넘게 움직이는 내용은 멈출 수
// 있어야 한다(WCAG 2.2.2). 버튼은 JS가 있을 때만 보이고, 눌림 상태(aria-pressed)가 정지 여부다.
const button = document.querySelector<HTMLButtonElement>(
  '[data-marquee-toggle]',
);
const marquee = document.querySelector<HTMLElement>('[data-marquee]');

if (button && marquee) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const paused = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(paused));
    marquee.dataset.paused = String(paused);
  });
}
