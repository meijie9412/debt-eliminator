export interface TestResult {
    passed: number;
    failed: number;
    skipped: number;
    total: number;
    duration: number;
    tests: TestCase[];
    error?: string;
}
export interface TestCase {
    name: string;
    status: 'passed' | 'failed' | 'skipped';
    duration: number;
    error?: string;
}
export interface CoverageReport {
    lines: CoverageMetric;
    statements: CoverageMetric;
    functions: CoverageMetric;
    branches: CoverageMetric;
    uncoveredLines: number[];
    uncoveredFunctions: string[];
}
export interface CoverageMetric {
    total: number;
    covered: number;
    skipped: number;
    pct: number;
}
export interface CoverageDiff {
    before: CoverageReport;
    after: CoverageReport;
    lineDelta: number;
    statementDelta: number;
    functionDelta: number;
    branchDelta: number;
}
export interface AstNode {
    type: string;
    name?: string;
    loc?: {
        start: {
            line: number;
            column: number;
        };
        end: {
            line: number;
            column: number;
        };
    };
    range?: [number, number];
    children?: AstNode[];
    body?: AstNode[];
    declarations?: AstNode[];
    [key: string]: unknown;
}
export interface AstDiff {
    addedNodes: number;
    removedNodes: number;
    modifiedNodes: number;
    depthChange: number;
    nodeTypeChanges: Record<string, {
        before: number;
        after: number;
    }>;
}
export interface VerificationInput {
    projectPath: string;
    testCommand: string;
    coverageCommand: string;
    baseline?: {
        coverage: CoverageReport;
        testResults: TestResult;
    };
}
export interface VerificationResult {
    status: 'pass' | 'fail' | 'needs-review';
    testResults: TestResult;
    coverageDiff: CoverageDiff | null;
    astDiff: AstDiff | null;
    recommendations: string[];
}
//# sourceMappingURL=types.d.ts.map