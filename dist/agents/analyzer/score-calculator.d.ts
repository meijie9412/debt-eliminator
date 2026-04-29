import { Violation } from './rule-engine.js';
export interface ScoreBreakdown {
    baseScore: number;
    errorPenalty: number;
    warningPenalty: number;
    infoPenalty: number;
    finalScore: number;
    grade: string;
}
export interface ScoringWeights {
    errorWeight: number;
    warningWeight: number;
    infoWeight: number;
    maxScore: number;
}
export declare class ScoreCalculator {
    private weights;
    constructor(weights?: Partial<ScoringWeights>);
    calculate(violations: Violation[], totalEntities?: number): ScoreBreakdown;
    private emptyScore;
    private getGrade;
    calculateRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical';
    getPriorityViolations(violations: Violation[], limit?: number): Violation[];
    generateSummary(violations: Violation[]): {
        total: number;
        errors: number;
        warnings: number;
        infos: number;
        riskLevel: string;
    };
}
//# sourceMappingURL=score-calculator.d.ts.map