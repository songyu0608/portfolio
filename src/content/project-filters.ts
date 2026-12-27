// Projects 목록 기간 타임라인(T24)의 기술 칩. 칩을 누르면 해당하는 프로젝트의 막대만 강조하고, 다른 행은 숨기지 않는다.
// 기술 이름은 프로젝트 콘텐츠의 tech·aiTools 값과 비교한다. 해당하는 프로젝트가 0건인 칩은 출력하지 않는다.
interface FilterSource {
  tech: string[];
  aiTools?: string[];
}

export const projectFilters: {
  id: string;
  label: string | { ja: string; en: string };
  match: (project: FilterSource) => boolean;
}[] = [
  {
    id: 'sql',
    label: 'SQL',
    match: ({ tech }) => tech.some((name) => /\bSQL\b/.test(name)),
  },
  {
    id: 'java',
    label: 'Java',
    match: ({ tech }) => tech.some((name) => /\bJava\b/.test(name)),
  },
  {
    id: 'aws',
    label: 'AWS',
    match: ({ tech }) => tech.some((name) => /^(AWS|Amazon)\b/.test(name)),
  },
  {
    id: 'python',
    label: 'Python',
    match: ({ tech }) => tech.includes('Python'),
  },
  {
    id: 'ai',
    label: { ja: '生成AI', en: 'Generative AI' },
    match: ({ aiTools }) => (aiTools?.length ?? 0) > 0,
  },
  {
    id: 'cobol',
    label: 'COBOL',
    match: ({ tech }) => tech.includes('COBOL'),
  },
];
