// Projects 목록: 페이지 머리 → 실무 프로젝트(기간 타임라인 + 기술 칩, T24) → 개인 개발.
// 배치 규칙은 docs/DESIGN.md §7. 대표 프로젝트는 따로 묶지 않고 타임라인 행의 「代表プロジェクト」 표시로 구분한다.
import { translationExtension } from '../../content/personal-projects';
import { experienceText } from '../../i18n/experience';
import { ui, type Locale } from '../../i18n/ui';
import type { ProjectsContent } from '../../lib/content';
import { cx } from '../../lib/cx';
import ProjectTimeline from '../ProjectTimeline';
import PersonalProjects from './PersonalProjects';
import styles from './ProjectsPage.module.css';

interface Props extends ProjectsContent {
  locale: Locale;
}

export default function ProjectsPage({
  locale,
  work,
  personal,
  timeline,
}: Props) {
  const text = experienceText[locale];
  const extension = personal.find(
    (project) => project.slug === translationExtension.slug,
  );
  const remaining = personal.filter((project) => project !== extension);

  return (
    <div className="container">
      <section className={styles.intro} aria-labelledby="projects-title">
        <h1 id="projects-title">{ui[locale].pages.projects.name}</h1>
        <p className={styles.introText}>{text.projectsIntro}</p>
      </section>

      {work.length > 0 && (
        <section
          className={styles.section}
          aria-labelledby="projects-work-title"
        >
          <h2 id="projects-work-title">{text.workTitle}</h2>
          <div className={styles.body}>
            <ProjectTimeline
              locale={locale}
              projects={work}
              timeline={timeline}
              heading="h3"
              filters
            />
          </div>
        </section>
      )}

      {personal.length > 0 && (
        <section
          className={styles.section}
          aria-labelledby="projects-personal-title"
        >
          <h2 id="projects-personal-title">{ui[locale].projects.others}</h2>
          {extension && (
            <PersonalProjects locale={locale} extension={extension} />
          )}
          {remaining.length > 0 && (
            <div className={cx(styles.body)}>
              <ProjectTimeline
                locale={locale}
                projects={remaining}
                timeline={timeline}
                heading="h3"
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
