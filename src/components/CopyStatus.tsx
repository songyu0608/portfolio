// 메일 복사 결과를 보여 주는 칸(Contact·Home, docs/DESIGN.md §8). src/scripts/copy-button.ts가
// data-copy-status에 결과 문구를 2초 동안 쓴다. 문구가 나타날 때 버튼이나 주변이 움직이지 않도록, 같은
// 칸에 결과 문구 두 개(성공·실패)를 보이지 않게 겹쳐 두어 가장 긴 문구가 그 폭·글자 크기에서 차지하는
// 크기만큼 처음부터 자리를 잡는다. 겹친 문구는 visibility: hidden + aria-hidden이라 읽히지 않는다.
// 복사 버튼이 보일 때(JS·클립보드 사용 가능)만 칸을 그린다.
import { cx } from '../lib/cx';
import styles from './CopyStatus.module.css';

interface Props {
  done: string;
  failed: string;
  className?: string;
}

export default function CopyStatus({ done, failed, className }: Props) {
  return (
    <span className={cx(styles.slot, className)}>
      <span className={styles.reserve} aria-hidden="true">
        {done}
      </span>
      <span className={styles.reserve} aria-hidden="true">
        {failed}
      </span>
      <span className={styles.status} role="status" data-copy-status></span>
    </span>
  );
}
