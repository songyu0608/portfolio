// Home 맨 위 점 이름(T23, docs/DESIGN.md §5 "점 이름"). 로마자 이름을 글자로 내보내고, 스크립트
// (src/scripts/name-field.ts)가 겹쳐 둔 캔버스에 같은 자리의 점으로 다시 그린 뒤 글자를 숨긴다(data-ready).
// 그래서 JS가 없으면 글자 그대로 보이고(빈 캔버스는 투명), 캔버스는 절대 위치라 상자 크기가 바뀌지 않는다.
// 이름은 h1(히어로 본문)에 있으므로 이 띠는 장식이다(aria-hidden).
import styles from './NameField.module.css';

export default function NameField({ name }: { name: string }) {
  return (
    <div className={styles.field} aria-hidden="true" data-name-field>
      <span className={styles.text} lang="en" data-name-text>
        {name}
      </span>
      <canvas className={styles.canvas} data-name-canvas></canvas>
    </div>
  );
}
