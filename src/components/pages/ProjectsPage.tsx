import { translationExtension } from '../../content/personal-projects';
import { professionalSlugs } from '../../content/project-history';
import { experienceText } from '../../i18n/experience';
import { ui, type Locale } from '../../i18n/ui';
import type { Project, ProjectsContent } from '../../lib/content';
import { cx } from '../../lib/cx';
import ProjectCard from '../ProjectCard';
import PersonalProjects from './PersonalProjects';
import styles from './ProjectsPage.module.css';

interface Props extends ProjectsContent {
  locale: Locale;
}

function ProjectGrid({
  locale,
  projects,
  heading,
}: {
  locale: Locale;
  projects: Project[];
  heading: 'h3' | 'h4';
}) {
  return (
    <ul
      className={cx('project-grid', styles.body)}
      data-count={projects.length}
    >
      {projects.map((project) => (
        <li key={project.slug}>
          <ProjectCard locale={locale} project={project} heading={heading} />
        </li>
      ))}
    </ul>
  );
}

export default function ProjectsPage({ locale, featured, others }: Props) {
  const text = experienceText[locale];
  const isWork = (project: Project) => professionalSlugs.has(project.slug);
  const workGroups = [
    {
      id: 'featured',
      title: ui[locale].project.featured,
      projects: featured.filter(isWork),
    },
    {
      id: 'other-work',
      title: text.otherWorkTitle,
      projects: others.filter(isWork),
    },
  ].filter((group) => group.projects.length > 0);
  const personal = [...featured, ...others].filter(
    (project) => !isWork(project),
  );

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

      {workGroups.length > 0 && (
        <section
          className={styles.section}
          aria-labelledby="projects-work-title"
        >
          <h2 id="projects-work-title">{text.workTitle}</h2>
          {workGroups.map((group) => (
            <section
              key={group.id}
              className={styles.subsection}
              aria-labelledby={`projects-${group.id}-title`}
            >
              <h3 id={`projects-${group.id}-title`}>{group.title}</h3>
              <ProjectGrid
                locale={locale}
                projects={group.projects}
                heading="h4"
              />
            </section>
          ))}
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
            <ProjectGrid locale={locale} projects={remaining} heading="h3" />
          )}
        </section>
      )}
    </div>
  );
}
