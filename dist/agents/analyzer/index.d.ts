import { Violation } from './rule-engine.js';
import { ScoreBreakdown } from './score-calculator.js';
export interface AnalysisResult {
    score: number;
    grade: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    violations: Violation[];
    breakdown: ScoreBreakdown;
    summary: {
        total: number;
        errors: number;
        warnings: number;
        infos: number;
    };
    recommendations: string[];
}
export interface AnalyzerConfig {
    rulesDir?: string;
    scoringWeights?: {
        errorWeight?: number;
        warningWeight?: number;
        infoWeight?: number;
    };
    maxViolations?: number;
}
export declare class Analyzer {
    private ruleEngine;
    private scoreCalculator;
    private maxViolations;
    constructor(config?: AnalyzerConfig);
    analyze(targetPath: string): AnalysisResult;
    analyzeViolations(violations: Violation[]): AnalysisResult;
    private createAnalysisResult;
    private generateRecommendations;
    checkNaming(name: string, entity: string, location: string): Violation[];
    checkFileOrganization(filePath: string): Violation[];
    checkComplexity(metric: string, value: number, entity: string, location: string): Violation[];
    checkDependency(fromModule: string, toModule: string): Violation[];
}
export { RuleEngine, Violation } from './rule-engine.js';
export { ScoreCalculator, ScoreBreakdown, ScoreBreakdown as ScoreResult } from './score-calculator.js';
//# sourceMappingURL=index.d.ts.map