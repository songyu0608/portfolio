// Home 기술 띠의 일시정지 버튼(T21, docs/DESIGN.md §5). 자동으로 5초 넘게 움직이는 내용은 멈출 수
// 있어야 한다(WCAG 2.2.2). HTML은 멈춘 상태(목록을 여러 줄로 펼침)로 나가고, 버튼을 보이고 연결한 뒤에만
// data-animate="true"로 흐름을 켠다. 그래서 JS가 없거나 이 스크립트가 실패하면 띠는 움직이지 않는다.
// 버튼의 눌림 상태(aria-pressed)가 정지 여부이고, 멈추면 다시 전체 목록을 펼친다.
// reduced-motion에서는 CSS가 흐름과 버튼을 모두 끈다.
const button = document.querySelector<HTMLButtonElement>(
  '[data-marquee-toggle]',
);
const marquee = document.querySelector<HTMLElement>('[data-marquee]');

if (button && marquee) {
  button.addEventListener('click', () => {
    const paused = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(paused));
    marquee.dataset.animate = String(!paused);
  });
  button.hidden = false;
  marquee.dataset.animate = 'true';
}
