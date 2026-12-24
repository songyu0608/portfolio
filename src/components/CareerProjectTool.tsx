import { ui, type Locale } from '../i18n/ui';
import type { Project } from '../lib/content';
import SkillTag from './SkillTag';
import styles from './CareerProjectTool.module.css';

// 공통 스택과 별도로 각 프로젝트에서 사용이 확인된 GitHub만 표시한다.
export default function CareerProjectTool({
  project,
  locale,
}: {
  project: Project;
  locale: Locale;
}) {
  if (!project.tech.includes('GitHub')) return null;
  return (
    <div className={styles.tool}>
      {ui[locale].project.tech}
      <SkillTag locale={locale} name="GitHub" project />
    </div>
  );
}
