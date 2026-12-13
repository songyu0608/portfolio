import { pastEngagements } from '../../content/project-history';
import { experienceText } from '../../i18n/experience';
import { localizePath, localizeProjectPath } from '../../i18n/paths';
import type { Locale } from '../../i18n/ui';
import type { Project } from '../../lib/content';
import CareerProjectTool from '../CareerProjectTool';
import Phrases from '../Phrases';
import styles from './AboutPage.module.css';

export default function ProjectHistory({
  locale,
  projects,
}: {
  locale: Locale;
  projects: Project[];
}) {
  const text = experienceText[locale];
  return (
    <section className={styles.section} aria-labelledby="about-project-history">
      <h2 id="about-project-history">{text.historyTitle}</h2>
      <p className={styles.description}>{text.historyIntro}</p>
      <table className={styles.history}>
        <thead>
          <tr>
            <th scope="col">{text.period}</th>
            <th scope="col">{text.duties}</th>
          </tr>
        </thead>
        <tbody>
          {pastEngagements.map((entry) => {
            const project = projects.find(
              (project) => project.slug === entry.slug,
            );
            if (!project) throw new Error(`Unknown project: ${entry.slug}`);
            return (
              <tr key={entry.slug}>
                <th scope="row">{project.period}</th>
                <td>
                  {entry[locale]}
                  {project.featuredOrder !== undefined && (
                    <a href={localizeProjectPath(locale, project.slug)}>
                      <Phrases text={project.title} />
                    </a>
                  )}
                  <CareerProjectTool project={project} locale={locale} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <a href={localizePath(locale, 'projects')}>{text.all}</a>
    </section>
  );
}
