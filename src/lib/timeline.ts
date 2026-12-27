// 프로젝트 기간을 기간 타임라인(T24)의 막대 위치로 바꾼다. 배치 규칙은 docs/DESIGN.md §7 "기간 타임라인".
// 기간 문자열은 「2026.08 – 現在」「2020.02 – 2021.05」 형식이다. 끝이 연월이 아니면(現在·Present) 진행 중이고,
// 끝을 빌드한 달로 본다. 연월로 시작하지 않는 기간(「個人開発」 등)은 막대가 없다.

/** 0~100(%)의 막대 위치. 축의 왼쪽 끝이 0이다. */
export interface TimelineBar {
  left: number;
  width: number;
  /** 끝이 정해지지 않은(진행 중인) 프로젝트 */
  ongoing: boolean;
}

/** 축과 프로젝트별 막대. 막대가 없는 프로젝트는 null이다. */
export interface Timeline {
  /** 축의 연도(첫 해 1월 ~ 마지막 해 12월) */
  years: number[];
  bars: Record<string, TimelineBar | null>;
}

interface Span {
  /** 연 × 12 + (월 - 1) */
  start: number;
  end: number;
  ongoing: boolean;
}

const PERIOD = /^(\d{4})\.(\d{2})\s*[–-]\s*(?:(\d{4})\.(\d{2}))?/;

const month = (year: string, mm: string) => Number(year) * 12 + Number(mm) - 1;

export function parsePeriod(period: string, now: Date): Span | null {
  const match = PERIOD.exec(period);
  if (!match) return null;
  const start = month(match[1], match[2]);
  const ongoing = match[3] === undefined || match[4] === undefined;
  const end = ongoing
    ? Math.max(start, now.getFullYear() * 12 + now.getMonth())
    : month(match[3]!, match[4]!);
  return { start, end, ongoing };
}

const round = (value: number) => Math.round(value * 100) / 100;

/** 프로젝트 전체에서 축을 정하고 막대 위치를 계산한다. */
export function buildTimeline(
  projects: { slug: string; period: string }[],
  now = new Date(),
): Timeline {
  const spans = new Map(
    projects.map((project) => [project.slug, parsePeriod(project.period, now)]),
  );
  const known = [...spans.values()].filter((span) => span !== null);
  if (known.length === 0) return { years: [], bars: {} };
  const first = Math.floor(Math.min(...known.map((s) => s.start)) / 12);
  const last = Math.floor(Math.max(...known.map((s) => s.end)) / 12);
  const total = (last - first + 1) * 12;
  const bars: Timeline['bars'] = {};
  for (const [slug, span] of spans) {
    bars[slug] = span
      ? {
          left: round(((span.start - first * 12) / total) * 100),
          width: round(((span.end - span.start + 1) / total) * 100),
          ongoing: span.ongoing,
        }
      : null;
  }
  return {
    years: Array.from({ length: last - first + 1 }, (_, i) => first + i),
    bars,
  };
}
