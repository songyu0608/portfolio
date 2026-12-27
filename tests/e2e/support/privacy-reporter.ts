// 실패한 줄은 표시하되 DOM, 기대값, 콘솔과 첨부 파일은 출력하지 않는다.
import { basename } from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

export default class PrivacyReporter implements Reporter {
  private passed = 0;
  private skipped = 0;
  private failed = 0;

  onTestEnd(test: TestCase, result: TestResult) {
    if (result.status === 'passed') this.passed++;
    else if (result.status === 'skipped') this.skipped++;
    else {
      this.failed++;
      const { file, line } = test.location;
      console.error(
        test.parent.project()?.name,
        basename(file),
        line,
        result.status,
      );
    }
  }

  onError() {
    console.error('Playwright runner error');
  }

  onEnd() {
    console.log(
      this.passed,
      'passed,',
      this.skipped,
      'skipped,',
      this.failed,
      'failed',
    );
  }
}
