import type { RefactorStep, RiskScore } from '../../core/types/index.js';
export interface PlannerConfig {
    maxRiskLevel?: 'low' | 'medium' | 'high';
    estimatedSteps?: number;
    respectDependencies?: boolean;
}
export declare class PlannerAgent {
    private config;
    constructor(config?: PlannerConfig);
    createPlan(smells: Array<{
        file: string;
        type: string;
        severity: string;
    }>, violations: Array<{
        file: string;
        severity: number;
    }>, riskScore: RiskScore): {
        steps: RefactorStep[];
        riskLevel: 'low' | 'medium' | 'high';
        estimatedTime: string;
    };
    private generateSteps;
    private mapSmellToAction;
    private mapSeverity;
    private sortByDependencies;
    private calculatePlanRisk;
    private estimateTime;
    generateRollbackPlan(steps: RefactorStep[]): string;
}
//# sourceMappingURL=index.d.ts.map