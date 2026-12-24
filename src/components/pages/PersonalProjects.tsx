import {
  personalTools,
  translationExtension,
} from '../../content/personal-projects';
import { localizeProjectPath } from '../../i18n/paths';
import { ui, type Locale } from '../../i18n/ui';
import type { Project } from '../../lib/content';
import { cx } from '../../lib/cx';
import ProfileMark from '../ProfileMark';
import SkillTag from '../SkillTag';
import styles from './ProjectsPage.module.css';

interface Props {
  locale: Locale;
  extension: Project;
}

export default function PersonalProjects({ locale, extension }: Props) {
  // 정적 HTML에서만 선택하고 어사인용 카드에도 내부 상세 링크는 남긴다.
  const showRepositories = process.env.SITE_VARIANT !== 'assign';
  const copy = translationExtension[locale];
  const cards = [
    {
      ...translationExtension,
      ...copy,
      tech: extension.tech,
      detail: localizeProjectPath(locale, extension.slug),
      install: copy.install,
    },
    ...personalTools.map((tool) => ({
      ...tool,
      ...tool[locale],
      detail: null,
      install: null,
    })),
  ];
  return (
    <ul className={cx('project-grid', styles.body, styles.personal)}>
      {cards.map(
        ({ repo, title, category, summary, note, tech, install, detail }) => (
          <li key={repo}>
            <article
              className={cx('card', styles.personalCard, detail && styles.lead)}
            >
              <p className={styles.category} lang="en">
                {category}
              </p>
              <h3>{title}</h3>
              <p>{summary}</p>
              <p className={styles.note}>{note}</p>
              <ul className={cx('tag-list', styles.skills)}>
                {tech.map((name) => (
                  <li key={name}>
                    <SkillTag locale={locale} name={name} project />
                  </li>
                ))}
              </ul>
              {install && <p className={styles.note}>{install}</p>}
              {(showRepositories || detail) && (
                <div className={styles.actions}>
                  {showRepositories && (
                    <a
                      className="button"
                      href={'https://github.com/songyu0608/' + repo}
                      aria-label={'GitHub · ' + title}
                    >
                      <ProfileMark id="github" />
                      GitHub<span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {detail && (
                    <a className="button" href={detail}>
                      {ui[locale].project.more}
                      <span aria-hidden="true">→</span>
                    </a>
                  )}
                </div>
              )}
            </article>
          </li>
        ),
      )}
    </ul>
  );
}
