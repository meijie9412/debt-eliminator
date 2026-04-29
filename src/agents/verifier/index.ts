import { CoverageCalculator, type DiffResult } from './coverage-calculator.js';
import type { VerificationResult } from '../../core/types/index.js';

export interface TestResult {
  passed: number;
  failed: number;
  total: number;
  duration: number;
  details?: Array<{ name: string; status: 'pass' | 'fail'; error?: string }>;
}

export class VerifierAgent {
  private coverageCalculator: CoverageCalculator;
  private config: {
    minCoverage?: number;
    failOnTestFailure?: boolean;
  };

  constructor(config?: { minCoverage?: number; failOnTestFailure?: boolean }) {
    this.coverageCalculator = new CoverageCalculator();
    this.config = {
      minCoverage: config?.minCoverage ?? 80,
      failOnTestFailure: config?.failOnTestFailure ?? true,
    };
  }

  async verify(
    testResults: TestResult,
    coverageDiff: DiffResult
  ): Promise<VerificationResult> {
    const coveragePass = coverageDiff.after.percentage >= (this.config.minCoverage ?? 80);
    const testsPass = testResults.failed === 0;

    const status: VerificationResult['status'] =
      testsPass && coveragePass
        ? 'pass'
        : !testsPass && this.config.failOnTestFailure
          ? 'fail'
          : 'needs-review';

    const recommendations = this.generateRecommendations(testResults, coverageDiff);

    return {
      status,
      testResults: {
        passed: testResults.passed,
        failed: testResults.failed,
        total: testResults.total,
      },
      coverageDiff: {
        before: coverageDiff.before.percentage,
        after: coverageDiff.after.percentage,
        delta: coverageDiff.delta,
      },
      recommendations,
    };
  }

  private generateRecommendations(testResults: TestResult, coverageDiff: DiffResult): string[] {
    const recommendations: string[] = [];

    if (testResults.failed > 0) {
      recommendations.push(`Fix ${testResults.failed} failing test(s) before merging`);
    }

    if (coverageDiff.after.percentage < (this.config.minCoverage ?? 80)) {
      recommendations.push(
        `Increase coverage from ${coverageDiff.after.percentage}% to ${this.config.minCoverage}%`
      );
    }

    if (coverageDiff.delta < 0) {
      recommendations.push(`Coverage dropped by ${Math.abs(coverageDiff.delta)}%`);
    }

    if (testResults.duration > 60000) {
      recommendations.push(`Test suite slow (${(testResults.duration / 1000).toFixed(1)}s)`);
    }

    return recommendations;
  }

  async runTests(pattern?: string): Promise<TestResult> {
    const cmd = pattern ? `vitest run --reporter=json ${pattern}` : 'vitest run --reporter=json';

    try {
      const { execSync } = await import('child_process');
      const output = execSync(cmd, { encoding: 'utf-8', cwd: process.cwd() });
      return this.parseVitestOutput(output);
    } catch (error) {
      const output = error instanceof Error && 'stdout' in error ? error.stdout as string : '';
      if (output) {
        return this.parseVitestOutput(output);
      }
      return { passed: 0, failed: 0, total: 0, duration: 0 };
    }
  }

  private parseVitestOutput(json: string): TestResult {
    try {
      const data = JSON.parse(json);
      const tests = data.testResults?.[0] || data;

      return {
        passed: tests.passedCount || tests.numPassingTests || 0,
        failed: tests.failedCount || tests.numFailingTests || 0,
        total: tests.numTotalTests || tests.testResults?.length || 0,
        duration: tests.duration || 0,
      };
    } catch {
      return { passed: 0, failed: 0, total: 0, duration: 0 };
    }
  }
}
