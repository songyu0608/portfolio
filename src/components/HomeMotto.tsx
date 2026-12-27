// Home 히어로의 큰 표어(T21, 효과는 T23, docs/DESIGN.md §5 "표어 효과"). 글자마다 span으로 나눠
// CSS가 차례로 등장시키고(--i가 순서), 스크립트(src/scripts/motto.ts)가 커서 근처 글자를 늘리고
// 스크롤에 따라 줄을 좌우로 민다. 표어는 장식이라 접근성 트리에 넣지 않는다(aria-hidden).
import type { CSSProperties } from 'react';
import styles from './HomeMotto.module.css';

/** 줄마다 글자 목록. 같은 글자가 여러 번 나오므로 줄 안 위치로 이름을 붙이고, 공백은 그대로 둔다. */
function splitLines(lines: readonly string[]) {
  let order = 0;
  return lines.map((line) => ({
    line,
    chars: Array.from(line).map((char, position) => ({
      char,
      id: `${line}:${String(position)}`,
      order: char === ' ' ? -1 : order++,
    })),
  }));
}

export default function HomeMotto({ lines }: { lines: readonly string[] }) {
  return (
    <p className={styles.motto} lang="en" aria-hidden="true" data-motto>
      {splitLines(lines).map(({ line, chars }, index) => (
        <span key={line} className={styles.line} data-motto-line>
          {chars.map(({ char, id, order }) =>
            order < 0 ? (
              ' '
            ) : (
              <span
                key={id}
                className={styles.letter}
                style={{ '--i': order } as CSSProperties}
                data-motto-letter
              >
                {char}
              </span>
            ),
          )}
          {index === 1 && <span className={styles.cursor}></span>}
        </span>
      ))}
    </p>
  );
}
