// 홈, About, 프로젝트 카드와 상세가 공유한다. 기술명은 항상 텍스트로 남긴다.
import { ui, type Locale } from '../i18n/ui';
import { cx } from '../lib/cx';
import ProfileMark from './ProfileMark';
import SkillIcon, { skillMarks } from './SkillIcon';

interface Props {
  locale: Locale;
  name: string;
  primary?: boolean;
  project?: boolean;
}

export default function SkillTag({
  locale,
  name,
  primary = false,
  project = false,
}: Props) {
  const mark = skillMarks.get(name);
  const className = cx('tag', primary && 'tag--featured');
  return (
    <span className={className}>
      {primary && <span className="sr-only">{ui[locale].skill.primary}</span>}
      {project && name === 'GitHub' ? (
        <ProfileMark id="github" />
      ) : (
        mark && <SkillIcon mark={mark} />
      )}
      {name}
    </span>
  );
}
