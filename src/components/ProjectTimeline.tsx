// 기간 타임라인(T24): 프로젝트를 행으로 나열하고, 행마다 같은 축 위에 참여 기간을 막대로 그린다.
// Projects 목록과 Home 대표 프로젝트가 쓴다. 배치 규칙은 docs/DESIGN.md §7 "기간 타임라인".
// 행 전체가 상세 링크다. 링크는 제목 안의 <a> 하나이고 ::after를 행 크기로 늘린다(카드와 같은 방식:
// 행 전체를 <a>로 감싸면 링크 이름이 행 전문이 되어 길어지기 때문이다). 기술 배지는 링크 위에 놓여 눌러도 이동하지 않는다.
// 정보는 모두 펼쳐 보인다. 막대는 장식이라 aria-hidden이고, 기간은 글자로도 있다.
// filters를 켜면 기술 칩을 내보낸다. 칩은 JS가 켜진 문서(html.js, BaseLayout이 첫 페인트 전에 붙임)에서만 보이고
// src/scripts/project-filter.ts가 연결한다. 스크립트가 연결한 뒤에 보이게 하면 목록이 밀려 CLS가 생긴다(T24 CI).
import type { CSSProperties } from 'react';
import { projectFilters } from '../content/project-filters';
import { PHASES } from '../content.config';
import { localizeProjectPath } from '../i18n/paths';
import { ui, type Locale } from '../i18n/ui';
import { localize, type Project } from '../lib/content';
import { cx } from '../lib/cx';
import type { Timeline } from '../lib/timeline';
import Phrases from './Phrases';
import ProjectTech from './ProjectTech';
import styles from './ProjectTimeline.module.css';

interface Props {
  locale: Locale;
  projects: Project[];
  timeline: Timeline;
  heading: 'h2' | 'h3' | 'h4';
  /** 기술 칩(Projects 목록만) */
  filters?: boolean;
}

export default function ProjectTimeline({
  locale,
  projects,
  timeline,
  heading: Heading,
  filters = false,
}: Props) {
  const text = ui[locale].project;
  const copy = ui[locale].projects.timeline;
  const chips = filters
    ? projectFilters
        .map((filter) => ({
          id: filter.id,
          label: localize(filter.label, locale),
          count: projects.filter((p) => filter.match(p)).length,
        }))
        .filter((chip) => chip.count > 0)
    : [];
  const filterIds = (project: Project) =>
    projectFilters
      .filter((filter) => filter.match(project))
      .map((filter) => filter.id)
      .join(' ');
  const years = timeline.years;
  const rootStyle = { '--years': years.length } as CSSProperties;

  return (
    <div className={styles.root} style={rootStyle} data-project-timeline>
      {chips.length > 0 && (
        <div className={styles.filters} data-project-filter>
          <div className={styles.chips} role="group" aria-label={copy.filter}>
            <span className={styles.filterLabel} aria-hidden="true">
              {copy.filter}
            </span>
            <button
              type="button"
              className={styles.chip}
              aria-pressed="true"
              data-filter="all"
            >
              {copy.all}
              <span className={styles.count}>{projects.length}</span>
            </button>
            {chips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className={styles.chip}
                aria-pressed="false"
                data-filter={chip.id}
                data-label={chip.label}
              >
                {chip.label}
                <span className={styles.count}>{chip.count}</span>
              </button>
            ))}
          </div>
          <p
            className={styles.status}
            aria-live="polite"
            data-filter-status
            data-idle={copy.idle}
            data-template={copy.result}
          >
            {copy.idle}
          </p>
        </div>
      )}

      {years.length > 0 && (
        <div className={styles.head} aria-hidden="true">
          <span className={styles.years}>
            {years.map((year) => (
              <span key={year}>{year}</span>
            ))}
          </span>
        </div>
      )}

      <ol className={styles.list}>
        {projects.map((project, index) => {
          const bar = timeline.bars[project.slug] ?? null;
          const handled = PHASES.filter((phase) =>
            project.phases.includes(phase),
          );
          return (
            <li key={project.slug}>
              <article
                className={styles.row}
                data-project
                data-filters={filterIds(project)}
              >
                <span className={styles.number} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className={styles.info}>
                  <Heading
                    className={styles.title}
                    style={{
                      viewTransitionName: `project-title-${project.slug}`,
                    }}
                  >
                    <a
                      className={styles.link}
                      href={localizeProjectPath(locale, project.slug)}
                    >
                      <Phrases text={project.title} />
                    </a>
                  </Heading>
                  <p className={styles.meta}>
                    <span className={styles.period}>{project.period}</span>
                    {project.featuredOrder !== undefined && (
                      <span className={styles.badge}>{text.featured}</span>
                    )}
                    {filters && (
                      <span className={styles.match} data-match hidden>
                        {copy.match}
                      </span>
                    )}
                  </p>
                  <p className={styles.summary}>{project.summary}</p>
                  <dl className={styles.facts}>
                    <div>
                      <dt className="sr-only">{text.role}</dt>
                      <dd className={styles.role}>{project.role}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">{text.phases}</dt>
                      <dd className={styles.phases}>
                        {handled.map((phase) => text.phase[phase]).join(' · ')}
                      </dd>
                    </div>
                    {project.featuredOrder !== undefined && (
                      <div className={styles.result}>
                        <dt>{text.highlights}</dt>
                        <dd>
                          <ul>
                            {project.highlights.map((highlight) => (
                              <li key={highlight}>{highlight}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    )}
                    <ProjectTech
                      locale={locale}
                      project={project}
                      className={styles.tech}
                    />
                  </dl>
                </div>
                <div className={styles.axisCell} aria-hidden="true">
                  {bar ? (
                    <>
                      <span className={styles.axis} data-axis>
                        <span
                          className={cx(styles.bar, bar.ongoing && styles.now)}
                          data-bar
                          data-ongoing={bar.ongoing || undefined}
                          style={
                            {
                              '--left': `${bar.left}%`,
                              '--width': `${bar.width}%`,
                            } as CSSProperties
                          }
                        />
                      </span>
                      <span className={styles.axisEnds}>
                        <span>{years[0]}</span>
                        <span>{years.at(-1)}</span>
                      </span>
                    </>
                  ) : (
                    <span className={styles.noPeriod}>{copy.noPeriod}</span>
                  )}
                </div>
                <svg
                  className={styles.arrow}
                  viewBox="0 0 16 16"
                  width="20"
                  height="20"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M2 8h11M9 4l4 4-4 4" />
                </svg>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
