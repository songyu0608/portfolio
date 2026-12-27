// Home(T21 에디토리얼 레이아웃, T23 효과): 히어로(점 이름·표어·이름) → 일하는 방식 3칸 → 기술 띠 → 숫자 띠 → 대표 프로젝트 → 경력 요약 → 연락 띠.
// 배치 규칙은 docs/DESIGN.md §5. 콘텐츠 값은 Home 레이아웃(src/layouts/HomeLayout.astro)이 조회해 넘기고,
// UI 문구는 src/i18n/ui.ts에서 가져온다.
// 한 줄 소개의 디코딩(src/scripts/hero-decode.ts)은 data-decode로, 메일 복사(src/scripts/copy-button.ts)는
// data-copy·data-copy-area·data-copy-status로 대상을 찾는다.
import type { ReactNode } from 'react';
import {
  localizePath,
  localizeProjectPath,
  type PageKey,
} from '../../i18n/paths';
import { ui, type Locale } from '../../i18n/ui';
import { cx } from '../../lib/cx';
import CopyStatus from '../CopyStatus';
import type {
  ContactContent,
  ContactLinkId,
  HomeContent,
} from '../../lib/content';
import HomeMotto from '../HomeMotto';
import NameField from '../NameField';
import Phrases from '../Phrases';
import ProfileMark from '../ProfileMark';
import ProjectCard from '../ProjectCard';
import SkillTag from '../SkillTag';
import styles from './HomePage.module.css';

interface Props extends HomeContent {
  locale: Locale;
  contact: ContactContent;
}

const socialOrder = ['linkedin', 'github'] as const;

function ContactIcon({ id }: { id: ContactLinkId | 'email' }) {
  if (id !== 'email') {
    return <ProfileMark id={id} />;
  }
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 5h18v14H3z M3 6l9 7 9-7" />
    </svg>
  );
}

/** 오른쪽 위를 가리키는 화살표(장식). */
function Arrow() {
  return (
    <svg
      className={styles.arrow}
      aria-hidden="true"
      focusable="false"
      width="12"
      height="12"
      viewBox="0 0 12 12"
    >
      <path d="M3 9 9 3M4 3h5v5" />
    </svg>
  );
}

/** 섹션 머리: 번호 라벨(영문, 장식) → h2 → 소개 → 링크. */
function SectionHead({
  id,
  eyebrow,
  title,
  intro,
  link,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className={styles.head}>
      <div>
        <p className={styles.eyebrow} lang="en" aria-hidden="true">
          {eyebrow}
        </p>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
      </div>
      {(intro || link) && (
        <div className={styles.headAside}>
          {intro && <p className={styles.intro}>{intro}</p>}
          {link && (
            <a className={styles.textLink} href={link.href}>
              {link.label}
              <Arrow />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default function HomePage({
  locale,
  contact,
  profile,
  latinName,
  skills,
  stats,
  current,
  history,
  projects,
}: Props) {
  const text = ui[locale].home;
  const contactText = ui[locale].contact;
  const href = (page: PageKey) => localizePath(locale, page);
  const numbers = [
    { id: 'projects', value: stats.projects, ...text.numbers.projects },
    { id: 'since', value: stats.since, ...text.numbers.since },
    { id: 'skills', value: stats.skills, ...text.numbers.skills },
    { id: 'aiTools', value: stats.aiTools, ...text.numbers.aiTools },
  ];
  const marquee = (hidden: boolean) => (
    <ul className={styles.track} aria-hidden={hidden || undefined}>
      {skills.map((name) => (
        <li key={name}>
          <SkillTag locale={locale} name={name} />
        </li>
      ))}
    </ul>
  );

  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        {/* 장식(점 이름·표어)만 화면 폭 상자로 감싸 가로 넘침을 자른다. 본문은 자르지 않는다(T23 리뷰). */}
        <div className={styles.heroDeco}>
          <div className="container">
            <NameField name={latinName} />
            <p
              className={cx(styles.eyebrow, styles.heroEyebrow)}
              lang="en"
              aria-hidden="true"
            >
              {text.hero.eyebrow}
            </p>
            <HomeMotto lines={text.hero.motto} />
          </div>
        </div>
        <div className={cx('container', styles.heroBody)}>
          <div>
            <h1 id="home-title" className={styles.name}>
              {profile.name}
            </h1>
            <p className={styles.role}>{profile.role}</p>
            <p className={styles.tagline} data-decode>
              <Phrases text={profile.tagline} />
            </p>
            <div className={styles.actions}>
              <a
                className={cx(
                  'button',
                  'button--primary',
                  styles.contactButton,
                )}
                href={`mailto:${contact.email.address}`}
              >
                <ContactIcon id="email" />
                {text.actions.email}
                {contact.email.placeholder && contactText.placeholder}
              </a>
              {socialOrder.map((id) => {
                const link = contact.links.find((item) => item.id === id);
                if (!link) return null;
                return (
                  <a
                    key={id}
                    className={cx('button', styles.contactButton)}
                    href={link.url}
                  >
                    <ContactIcon id={id} />
                    {contactText.method[id]}
                    {link.placeholder && contactText.placeholder}
                  </a>
                );
              })}
            </div>
          </div>
          <aside className={styles.now} aria-labelledby="home-now">
            <p className={styles.nowHead}>
              <span id="home-now" lang="en">
                {text.hero.now}
              </span>
              <span>{current.period}</span>
            </p>
            <p className={styles.nowTitle}>
              <Phrases text={current.title} />
            </p>
            <p className={styles.nowSummary}>{current.summary}</p>
            <p className={styles.nowTech}>{current.tech.join(' / ')}</p>
          </aside>
        </div>
      </section>

      <section
        className={cx('container', styles.principles)}
        aria-labelledby="home-principles-title"
      >
        <h2 id="home-principles-title" className="sr-only">
          {text.principles.title}
        </h2>
        <ul className={styles.principleList}>
          {text.principles.items.map((item) => (
            <li key={item.title}>
              <h3 className={styles.principleTitle}>{item.title}</h3>
              <p className={styles.principleBody}>{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.stack} aria-labelledby="home-skills-title">
        <div className="container">
          <SectionHead
            id="home-skills-title"
            eyebrow={text.skills.eyebrow}
            title={text.skills.title}
            intro={text.skills.intro}
          />
          {/* JS가 없으면 hidden 그대로 두고 띠도 흐르지 않는다(src/scripts/marquee.ts가 둘 다 켬). reduced-motion에서는 CSS로 숨긴다. */}
          <button
            type="button"
            className={styles.pause}
            hidden
            aria-pressed="false"
            data-marquee-toggle
          >
            <svg
              className={styles.pauseIcon}
              viewBox="0 0 12 12"
              width="12"
              height="12"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M3.5 2v8M8.5 2v8" />
            </svg>
            {text.skills.pause}
          </button>
        </div>
        <div className={styles.marquee} data-marquee>
          {marquee(false)}
          {marquee(true)}
        </div>
      </section>

      <section className={styles.numbers} aria-labelledby="home-numbers-title">
        <div className={cx('container', styles.numbersInner)}>
          <div>
            <p className={styles.eyebrow} lang="en" aria-hidden="true">
              {text.numbers.eyebrow}
            </p>
            <h2 id="home-numbers-title" className={styles.numbersTitle}>
              {text.numbers.title}
            </h2>
          </div>
          <ul className={styles.stats}>
            {numbers.map(({ id, value, unit, label }) => (
              <li key={id}>
                <p className={styles.statValue}>
                  {value}
                  {unit && <span className={styles.statUnit}>{unit}</span>}
                </p>
                <p className={styles.statLabel}>{label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className={cx('container', styles.section)}
        aria-labelledby="home-projects-title"
      >
        <SectionHead
          id="home-projects-title"
          eyebrow={text.projects.eyebrow}
          title={ui[locale].project.featured}
          intro={text.projects.intro}
          link={{ href: href('projects'), label: text.projects.all }}
        />
        <ul className="project-grid" data-count={projects.length}>
          {projects.map((project) => (
            <li key={project.slug}>
              <ProjectCard locale={locale} project={project} />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.history} aria-labelledby="home-history-title">
        <div className="container">
          <SectionHead
            id="home-history-title"
            eyebrow={text.history.eyebrow}
            title={text.history.title}
            link={{ href: href('about'), label: text.history.all }}
          />
          <ol className={styles.historyList}>
            {history.map((project) => (
              <li key={project.slug} className={styles.historyItem}>
                <span className={styles.historyPeriod}>{project.period}</span>
                <a
                  className={styles.historyTitle}
                  href={localizeProjectPath(locale, project.slug)}
                >
                  <Phrases text={project.title} />
                </a>
                <span className={styles.historyRole}>{project.role}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.contact} aria-labelledby="home-contact-title">
        <div className="container">
          <p
            className={cx(styles.eyebrow, styles.contactEyebrow)}
            lang="en"
            aria-hidden="true"
          >
            {text.contact.eyebrow}
          </p>
          <div className={styles.contactHead}>
            <h2 id="home-contact-title" className={styles.contactTitle}>
              <Phrases text={text.contact.title} />
            </h2>
            <p className={styles.contactIntro}>{contact.intro}</p>
          </div>
          <div className={styles.contactGrid}>
            <div className={styles.contactBlock} data-copy-area>
              {/* 복사 결과는 라벨 줄에 쓴다(버튼 아래에 두면 화면 아래 끝에서 가려진다). 가장 긴 문구만큼
                  자리를 미리 잡아 문구가 나타나도 버튼이 움직이지 않는다(CopyStatus, T21 재검토). */}
              <div className={styles.contactLabelRow}>
                <p className={styles.contactLabel} lang="en">
                  {text.contact.direct}
                </p>
                <CopyStatus
                  className={styles.copyStatus}
                  done={contactText.copy.done}
                  failed={contactText.copy.failed}
                />
              </div>
              <div className={styles.contactEmailRow}>
                <p className={styles.contactEmail}>
                  <a href={`mailto:${contact.email.address}`}>
                    {contact.email.address}
                  </a>
                  {contact.email.placeholder && contactText.placeholder}
                </p>
                {/* JS가 없거나 클립보드를 쓸 수 없으면 hidden 그대로 둔다(스크립트가 켬). */}
                <button
                  type="button"
                  className={styles.copy}
                  hidden
                  aria-label={contactText.copy.name}
                  data-copy={contact.email.address}
                  data-done={contactText.copy.done}
                  data-failed={contactText.copy.failed}
                >
                  <svg
                    className={styles.copyIcon}
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <rect x="9" y="9" width="12" height="12" rx="2"></rect>
                    <path d="M5 15V5a2 2 0 0 1 2-2h10"></path>
                  </svg>
                  {contactText.copy.label}
                </button>
              </div>
            </div>
            <div className={styles.contactBlock}>
              <p className={styles.contactLabel} lang="en">
                {text.contact.channels}
              </p>
              <ul className={styles.channels}>
                {contact.links.map((link) => (
                  <li key={link.id}>
                    <a className={styles.channel} href={link.url}>
                      {contactText.method[link.id]}
                      {link.placeholder && contactText.placeholder}
                      <Arrow />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
