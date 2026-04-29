export interface CodeSmell {
    file: string;
    line: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
    type: 'duplicated-code' | 'deep-nesting' | 'large-file' | 'large-function' | 'no-test' | 'magic-number' | 'unused-import';
    description: string;
}
export interface ArchitectureViolation {
    file: string;
    rule: string;
    severity: number;
    suggestion: string;
    type: string;
}
export interface RiskScore {
    overall: number;
    smells: CodeSmell[];
    violations: Array<{
        file: string;
        severity: number;
    }>;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
}
export interface RefactorStep {
    id: string;
    filePath: string;
    action: 'extract' | 'inline' | 'rename' | 'move' | 'delete' | 'replace';
    description: string;
    riskLevel: 'low' | 'medium' | 'high';
}
export interface RefactorPlan {
    steps: RefactorStep[];
    riskLevel: 'low' | 'medium' | 'high';
    rollbackPlan: string;
    estimatedTime: string;
    dependencies: Record<string, string[]>;
}
export interface VerificationResult {
    status: 'pass' | 'fail' | 'needs-review';
    testResults: {
        passed: number;
        failed: number;
        total: number;
    };
    coverageDiff: {
        before: number;
        after: number;
        delta: number;
    };
    recommendations: string[];
}
export interface DebtEliminatorConfig {
    rulesDir: string;
    threshold: {
        maxFileLines: number;
        maxFunctionLines: number;
        maxNestingDepth: number;
        minCoverage: number;
    };
    excludePatterns: string[];
}
export interface ScanResult {
    file: string;
    smells: CodeSmell[];
    metrics: {
        lines: number;
        functions: number;
        cyclomaticComplexity: number;
    };
}
export interface AnalysisResult {
    score: number;
    grade: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    violations: ArchitectureViolation[];
    summary: {
        total: number;
        errors: number;
        warnings: number;
        infos: number;
    };
    recommendations: string[];
}
//# sourceMappingURL=index.d.ts.map