import { experienceText } from '../../i18n/experience';
import { ui, type Locale } from '../../i18n/ui';
import { professionalSlugs } from '../../content/project-history';
import { cx } from '../../lib/cx';
import type { ProjectsContent } from '../../lib/content';
import ProjectCard from '../ProjectCard';
import styles from './ProjectsPage.module.css';

interface Props extends ProjectsContent {
  locale: Locale;
}

export default function ProjectsPage({ locale, featured, others }: Props) {
  const text = experienceText[locale];
  const projects = [...featured, ...others];
  const groups = [
    {
      id: 'work',
      title: text.workTitle,
      projects: projects.filter((project) =>
        professionalSlugs.has(project.slug),
      ),
    },
    {
      id: 'personal',
      title: ui[locale].projects.others,
      projects: projects.filter(
        (project) => !professionalSlugs.has(project.slug),
      ),
    },
  ];
  return (
    <div className="container">
      <section className={styles.intro} aria-labelledby="projects-title">
        <h1 id="projects-title">{ui[locale].pages.projects.name}</h1>
        <p className={styles.introText}>{text.projectsIntro}</p>
      </section>
      {groups
        .filter((group) => group.projects.length > 0)
        .map((group) => (
          <section
            key={group.id}
            className={styles.section}
            aria-labelledby={`projects-${group.id}-title`}
          >
            <h2 id={`projects-${group.id}-title`}>{group.title}</h2>
            <ul
              className={cx('project-grid', styles.body)}
              data-count={group.projects.length}
            >
              {group.projects.map((project) => (
                <li key={project.slug}>
                  <ProjectCard locale={locale} project={project} />
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
