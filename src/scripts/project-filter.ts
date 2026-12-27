// Projects 기간 타임라인의 기술 칩(T24, docs/DESIGN.md §7 "기간 타임라인"). 칩은 hidden으로 나가고,
// 이 스크립트가 연결한 뒤에만 보인다(JS가 없으면 칩이 없다). 칩을 누르면 그 기술을 쓰지 않은 행에
// data-dim을 붙여 막대를 회색으로 바꾸고, 해당 건수를 알림 문구(aria-live)로 알린다. 행은 숨기지 않는다.
for (const filter of document.querySelectorAll<HTMLElement>(
  '[data-project-filter]',
)) {
  const timeline = filter.closest('[data-project-timeline]');
  const status = filter.querySelector<HTMLElement>('[data-filter-status]');
  const buttons = [
    ...filter.querySelectorAll<HTMLButtonElement>('button[data-filter]'),
  ];
  if (!timeline || !status || buttons.length === 0) continue;
  const rows = [...timeline.querySelectorAll<HTMLElement>('[data-project]')];

  const apply = (button: HTMLButtonElement) => {
    const id = button.dataset.filter ?? 'all';
    let count = 0;
    for (const row of rows) {
      const hit =
        id === 'all' || (row.dataset.filters ?? '').split(' ').includes(id);
      row.toggleAttribute('data-dim', !hit);
      if (hit) count += 1;
    }
    for (const other of buttons) {
      other.setAttribute('aria-pressed', String(other === button));
    }
    status.textContent =
      id === 'all'
        ? (status.dataset.idle ?? '')
        : (status.dataset.template ?? '')
            .replace('{name}', button.dataset.label ?? '')
            .replace('{count}', String(count));
  };

  for (const button of buttons) {
    button.addEventListener('click', () => apply(button));
  }
  filter.hidden = false;
}
