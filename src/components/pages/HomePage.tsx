// Home: 히어로 → 핵심 기술 → 대표 프로젝트. 배치 규칙은 docs/DESIGN.md §5.
// 콘텐츠 값은 Home 레이아웃(src/layouts/HomeLayout.astro)이 조회해 넘기고, UI 문구는 src/i18n/ui.ts에서 가져온다.
// 한 줄 소개의 디코딩(src/scripts/hero-decode.ts)은 data-decode로 대상을 찾는다.
import { localizePath } from '../../i18n/paths';
import { ui, type Locale } from '../../i18n/ui';
import { cx } from '../../lib/cx';
import type {
  ContactContent,
  ContactLinkId,
  HomeContent,
} from '../../lib/content';
import Phrases from '../Phrases';
import ProjectCard from '../ProjectCard';
import SkillTag from '../SkillTag';
import styles from './HomePage.module.css';

interface Props extends HomeContent {
  locale: Locale;
  contact: ContactContent;
}

const socialOrder = ['linkedin', 'github'] as const;

const iconPaths: Record<ContactLinkId | 'email', string> = {
  email: 'M3 5h18v14H3z M3 6l9 7 9-7',
  linkedin: 'M5 9v10 M5 5v.01 M10 19V9 M10 13a4 4 0 0 1 8 0v6',
  github:
    'M9 19c-4 1.2-4-2-6-2m12 4v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.7A5.2 5.2 0 0 0 18.8 4 4.8 4.8 0 0 0 18.7 1S17.6.7 15 2.4a12 12 0 0 0-6 0C6.4.7 5.3 1 5.3 1A4.8 4.8 0 0 0 5.2 4a5.2 5.2 0 0 0-1.4 3.8c0 5.2 3.1 6.4 6.1 6.7a3.4 3.4 0 0 0-.9 2.6V21',
};

function ContactIcon({ id }: { id: keyof typeof iconPaths }) {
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
      <path d={iconPaths[id]} />
    </svg>
  );
}

export default function HomePage({
  locale,
  contact,
  profile,
  skills,
  aiTools,
  projects,
}: Props) {
  const text = ui[locale].home;
  const projectsHref = localizePath(locale, 'projects');
  const contactText = ui[locale].contact;
  return (
    <div className="container">
      <section className={styles.hero} aria-labelledby="home-title">
        <h1 id="home-title">{profile.name}</h1>
        <p className={styles.role}>{profile.role}</p>
        <p className={styles.tagline} data-decode>
          <Phrases text={profile.tagline} />
        </p>
        <div className={styles.actions}>
          <a
            className={cx('button', 'button--primary', styles.contactButton)}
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
      </section>

      <section className={styles.section} aria-labelledby="home-skills-title">
        <h2 id="home-skills-title">{text.skills.title}</h2>
        <p className={styles.description}>{ui[locale].skill.legend}</p>
        <ul className={cx('tag-list', styles.body)}>
          {skills.map((skill) => (
            <li key={skill.name}>
              <SkillTag
                locale={locale}
                name={skill.name}
                primary={skill.primary}
              />
            </li>
          ))}
        </ul>
        {aiTools.length > 0 && (
          <div className={styles.aiTools}>
            <h3>{ui[locale].skill.aiTools}</h3>
            <ul className="tag-list">
              {aiTools.map((name) => (
                <li key={name}>
                  <SkillTag locale={locale} name={name} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="home-projects-title">
        <h2 id="home-projects-title">{ui[locale].project.featured}</h2>
        <ul
          className={cx('project-grid', styles.body)}
          data-count={projects.length}
        >
          {projects.map((project) => (
            <li key={project.slug}>
              <ProjectCard locale={locale} project={project} />
            </li>
          ))}
        </ul>
        <a className={styles.more} href={projectsHref}>
          {text.projects.all}
          <span aria-hidden="true">→</span>
        </a>
      </section>
    </div>
  );
}
