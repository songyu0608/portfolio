// 기술명 전체가 일치할 때만 등록된 로고를 사용한다. 상표·저작권 고지는 public/brands/NOTICE.txt.
import type { CSSProperties } from 'react';
import { cx } from '../lib/cx';
import styles from './SkillIcon.module.css';

interface Mark {
  src: string;
  style?: string;
  original?: boolean;
}

export const skillMarks = new Map<string, Mark>([
  ['Python', { src: '/brands/python-logo-only.svg', style: styles.python }],
  ['PySpark', { src: '/brands/outline-star.svg' }],
  ['JavaScript', { src: '/brands/javascript.svg' }],
  ['PHP', { src: '/brands/php.svg', style: styles.php }],
  ['CSS', { src: '/brands/css.svg', style: styles.cssIcon }],
  ['HTML', { src: '/brands/code.svg', style: styles.symbol }],
  ['Chrome Extensions', { src: '/brands/extension.svg', style: styles.symbol }],
  ['PostgreSQL', { src: '/brands/postgresql.svg' }],
  ['SQL', { src: '/brands/database.svg', style: styles.symbol }],
  ['Java', { src: '/brands/java.svg', style: styles.java }],
  ['Spring', { src: '/brands/spring.svg' }],
  ['Oracle', { src: '/brands/oracle.svg', style: styles.oracle }],
  // AWS 서비스는 개별 아이콘 대신 AWS 마크를 함께 쓴다(T21).
  ['AWS', { src: '/brands/aws.svg', style: styles.aws }],
  ['AWS Glue', { src: '/brands/aws.svg', style: styles.aws }],
  ['Amazon Aurora', { src: '/brands/aws.svg', style: styles.aws }],
  ['Amazon Redshift', { src: '/brands/aws.svg', style: styles.aws }],
  ['Claude Code', { src: '/brands/claude.svg' }],
  ['Codex', { src: '/brands/codex.svg' }],
  [
    'IBM Bob',
    { src: '/brands/bob-color.svg', style: styles.symbol, original: true },
  ],
  ['Linux', { src: '/brands/tux-bw.svg', style: styles.linux, original: true }],
]);

export default function SkillIcon({ mark }: { mark: Mark }) {
  const tone = mark.original
    ? undefined
    : ({ '--skill-mark': `url("${mark.src}")` } as CSSProperties);
  return (
    <span
      aria-hidden="true"
      className={cx(styles.mark, mark.style, tone && styles.tone)}
      style={tone}
    >
      <img src={mark.src} alt="" width="18" height="18" />
    </span>
  );
}
