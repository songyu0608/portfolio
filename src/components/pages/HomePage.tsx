// Home: 히어로 → 사용 기술 → 대표 프로젝트. 배치 규칙은 docs/DESIGN.md §5.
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
import ProfileMark from '../ProfileMark';
import ProjectCard from '../ProjectCard';
import SkillTag from '../SkillTag';
import styles from './HomePage.module.css';
import details from './HomeDetails.module.css';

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

export default function HomePage({
  locale,
  contact,
  profile,
  skillGroups,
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
        <div className={details.stack}>
          {skillGroups.map(({ id, label, names }) => (
            <div key={id} className={details.row}>
              <h3>{label}</h3>
              <ul className="tag-list">
                {names.map((name) => (
                  <li key={name}>
                    <SkillTag locale={locale} name={name} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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
