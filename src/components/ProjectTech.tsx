// 프로젝트 카드와 상세 개요가 공유하는 기술·AI 개발 도구 목록.
import { ui, type Locale } from '../i18n/ui';
import type { Project } from '../lib/content';
import SkillTag from './SkillTag';

interface Props {
  locale: Locale;
  project: Project;
  className: string;
}

export default function ProjectTech({ locale, project, className }: Props) {
  const text = ui[locale];
  const groups = [
    { label: text.project.tech, names: project.tech },
    { label: text.skill.aiTools, names: project.aiTools },
  ];

  return groups.map(({ label, names }) =>
    names ? (
      <div key={label} className={className}>
        <dt>{label}</dt>
        <dd>
          <ul className="tag-list">
            {names.map((name) => (
              <li key={name}>
                <SkillTag locale={locale} name={name} project />
              </li>
            ))}
          </ul>
        </dd>
      </div>
    ) : null,
  );
}
