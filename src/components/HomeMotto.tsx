// Home 히어로의 큰 표어(T21 크기·배치, T25 스크롤 파이프라인 효과, docs/DESIGN.md §5 "표어 효과").
// 세 줄이 일하는 순서다: BUILD.(글자 블록이 위에서 떨어져 윤곽 자리에 놓인다) → WITH AI(화면 폭 띠가 지나가며
// 덮는다) → VERIFY.(글자가 검사처럼 하나씩 통과한다). 진행은 src/scripts/motto.ts가 맡는다.
// HTML은 다 끝난 모습으로 나간다(JS가 없거나 reduced-motion이면 그대로). 표어·진행 표시는 장식이라
// 접근성 트리에 넣지 않는다(aria-hidden).
import styles from './HomeMotto.module.css';

/** 줄의 글자 목록. 같은 글자가 여러 번 나오므로 줄 안 위치로 이름을 붙인다. */
const lettersOf = (line: string) =>
  Array.from(line).map((char, position) => ({
    char,
    id: `${line}:${String(position)}`,
  }));

export default function HomeMotto({
  lines,
  stages,
}: {
  /** 표어 3줄(만들기 / AI와 / 검증하기) */
  lines: readonly string[];
  /** 진행 표시의 단계 이름 3개(lines와 같은 순서) */
  stages: readonly string[];
}) {
  const [build = '', ai = '', verify = ''] = lines;
  const buildLetters = lettersOf(build);
  const verifyLetters = lettersOf(verify);
  // 진행 표시의 완료 값. HTML은 끝난 모습이고, 스크립트가 진행에 맞춰 바꾼다.
  const totals = [
    `${String(buildLetters.length)}/${String(buildLetters.length)}`,
    '100%',
    `${String(verifyLetters.length)}/${String(verifyLetters.length)}`,
  ];

  return (
    <>
      <div className={styles.stage} data-motto-stage>
        <p className={styles.motto} lang="en" aria-hidden="true" data-motto>
          <span className={styles.line}>
            {buildLetters.map(({ char, id }) => (
              <span key={id} className={styles.letter}>
                <span className={styles.slot}>{char}</span>
                <span className={styles.block} data-motto-block>
                  {char}
                </span>
              </span>
            ))}
          </span>
          <span className={styles.line}>
            <span>{ai}</span>
            <span className={styles.band} data-motto-band></span>
            <span className={styles.overlay} data-motto-band>
              {ai}
            </span>
          </span>
          <span className={styles.line}>
            {verifyLetters.map(({ char, id }) => (
              <span
                key={id}
                className={
                  char === '.' ? `${styles.check} ${styles.dot}` : styles.check
                }
                data-motto-check
              >
                {char}
              </span>
            ))}
          </span>
        </p>
        <div className={styles.progress} lang="en" aria-hidden="true">
          {stages.map((stage, index) => (
            <div key={stage} className={styles.step}>
              <span>{stage}</span>
              <span className={styles.count} data-motto-count>
                {totals[index]}
              </span>
              <span className={styles.bar}>
                <span className={styles.fill} data-motto-fill></span>
              </span>
            </div>
          ))}
        </div>
      </div>
      {/* 스크롤 연동(넓고 높은 화면)일 때만 높이가 생기는 빈 구간. 이 구간을 지나는 동안 표어가 화면에 고정된다. */}
      <div className={styles.track} aria-hidden="true" data-motto-track></div>
    </>
  );
}
