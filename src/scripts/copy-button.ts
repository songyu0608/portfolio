// 메일 주소 복사(Contact·Home, docs/DESIGN.md §8). 클립보드 API를 쓸 수 있을 때만 버튼을 보인다(점진적 향상).
// 버튼은 data-copy(복사할 값)·data-done·data-failed(결과 문구)를 갖고, 결과는 버튼을 감싼 data-copy-area 안의
// 보이는 data-copy-status(role="status")에 2초 동안 쓴다. 버튼 문구는 바꾸지 않는다: 보이는 문구와 접근 가능한
// 이름(aria-label)이 어긋나지 않게 하기 위해서다(WCAG 2.5.3). 상태는 data-state로 CSS에 넘긴다(아이콘).
const RESET_MS = 2000;
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-copy]');

if (navigator.clipboard && window.isSecureContext) {
  buttons.forEach((button) => {
    const status = button
      .closest('[data-copy-area]')
      ?.querySelector('[data-copy-status]');
    let timer: number | undefined;

    const show = (state: 'idle' | 'done' | 'failed') => {
      button.dataset.state = state;
      if (status)
        status.textContent =
          state === 'idle' ? '' : (button.dataset[state] ?? '');
    };

    button.hidden = false;
    button.addEventListener('click', async () => {
      window.clearTimeout(timer);
      // 같은 문구를 연달아 알릴 수 있게 비운 뒤 넣는다.
      if (status) status.textContent = '';
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '');
        show('done');
      } catch {
        show('failed');
      }
      timer = window.setTimeout(() => show('idle'), RESET_MS);
    });
  });
}
