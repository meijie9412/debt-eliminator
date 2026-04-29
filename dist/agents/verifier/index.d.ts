import { type DiffResult } from './coverage-calculator.js';
import type { VerificationResult } from '../../core/types/index.js';
export interface TestResult {
    passed: number;
    failed: number;
    total: number;
    duration: number;
    details?: Array<{
        name: string;
        status: 'pass' | 'fail';
        error?: string;
    }>;
}
export declare class VerifierAgent {
    private coverageCalculator;
    private config;
    constructor(config?: {
        minCoverage?: number;
        failOnTestFailure?: boolean;
    });
    verify(testResults: TestResult, coverageDiff: DiffResult): Promise<VerificationResult>;
    private generateRecommendations;
    runTests(pattern?: string): Promise<TestResult>;
    private parseVitestOutput;
}
//# sourceMappingURL=index.d.ts.map