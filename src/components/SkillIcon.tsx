// 직접 그린 장식용 그림만 등록한다. 출처·표기 기준은 docs/tasks/T06-skill-badges.md 참고.
const paths = new Map([
  [
    'Python',
    'M5 6Q4 5 5 4L8 2.5H13a3.5 3.5 0 0 1 0 7H7a4 4 0 0 0 0 8h6q3 0 4-3M5 6h3l2-1M7.5 4.3h.01M4.5 5H2',
  ],
  ['Java', 'M4 2h8l4 4v12H4z M12 2v4h4 M8 8.5h4m-1 0V13a2 2 0 0 1-4 0'],
  ['AWS Glue', 'M2 4h3c4 0 4 6 8 6h5M2 16h3c4 0 4-6 8-6m1-4 4 4-4 4'],
  [
    'GitHub',
    'M5 7v6M5 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0 6a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm10-6a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0 0c0 6-10 2-10 6',
  ],
]);

export default function SkillIcon({ name }: { name: string }) {
  const path = paths.get(name);
  if (!path) return null;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="1em"
      height="1em"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
