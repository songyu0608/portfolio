// 担当工程(T24): 다섯 공정을 고정 순서(PHASES)의 원 5개로 잇는다. 맡은 공정은 채운 원 + 체크,
// 맡지 않은 공정은 점선 원이다. 색·모양에 더해 공정마다 시각적으로 숨긴 상태 텍스트를 둔다.
// 프로젝트 상세 개요가 쓴다(목록 행은 맡은 공정 이름만 글자로 보인다). 배치 규칙은 docs/DESIGN.md §7.
import { PHASES } from '../content.config';
import { ui, type Locale } from '../i18n/ui';
import { cx } from '../lib/cx';
import type { Phase } from '../lib/content';
import styles from './PhaseList.module.css';

interface Props {
  locale: Locale;
  /** 맡은 공정 */
  phases: Phase[];
}

export default function PhaseList({ locale, phases }: Props) {
  const text = ui[locale].project;
  return (
    <ol className={styles.list}>
      {PHASES.map((phase) => {
        const handled = phases.includes(phase);
        return (
          <li key={phase} className={cx(styles.step, handled && styles.on)}>
            <span className={styles.dot} aria-hidden="true">
              {handled && (
                <svg
                  className={styles.check}
                  viewBox="0 0 12 12"
                  width="14"
                  height="14"
                  focusable="false"
                >
                  <path d="M2 6.5l2.5 2.5L10 3.5" />
                </svg>
              )}
            </span>
            <span className={styles.label}>
              {text.phase[phase]}
              <span className="sr-only">
                {handled ? text.phaseState.on : text.phaseState.off}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
