// 소개를 바꾸면 원본의 승인 상태를 상속하지 않는다. 누락된 표시는 미확정으로 센다.
export function contactIntroPlaceholder(
  original: boolean,
  override?: { intro?: unknown; placeholder?: boolean },
): boolean {
  return override?.intro === undefined
    ? original
    : (override.placeholder ?? true);
}
