import type { RefactorStep, RiskScore } from '../../core/types/index.js';
import { DependencyGraphBuilder } from './dependency-graph.js';

export interface PlannerConfig {
  maxRiskLevel?: 'low' | 'medium' | 'high';
  estimatedSteps?: number;
  respectDependencies?: boolean;
}

export class PlannerAgent {
  private config: PlannerConfig;

  constructor(config: PlannerConfig = {}) {
    this.config = {
      maxRiskLevel: 'high',
      estimatedSteps: 50,
      respectDependencies: true,
      ...config,
    };
  }

  createPlan(
    smells: Array<{ file: string; type: string; severity: string }>,
    violations: Array<{ file: string; severity: number }>,
    riskScore: RiskScore
  ): { steps: RefactorStep[]; riskLevel: 'low' | 'medium' | 'high'; estimatedTime: string } {
    const steps = this.generateSteps(smells, violations);
    const sortedSteps = this.config.respectDependencies ? this.sortByDependencies(steps) : steps;
    const riskLevel = this.calculatePlanRisk(sortedSteps);
    const estimatedTime = this.estimateTime(sortedSteps);

    return {
      steps: sortedSteps,
      riskLevel,
      estimatedTime,
    };
  }

  private generateSteps(
    smells: Array<{ file: string; type: string; severity: string }>,
    violations: Array<{ file: string; severity: number }>
  ): RefactorStep[] {
    const steps: RefactorStep[] = [];
    let stepId = 1;

    for (const smell of smells) {
      steps.push({
        id: `step-${stepId++}`,
        filePath: smell.file,
        action: this.mapSmellToAction(smell.type),
        description: `Fix ${smell.type} in ${smell.file}`,
        riskLevel: this.mapSeverity(smell.severity),
      });
    }

    for (const violation of violations) {
      steps.push({
        id: `step-${stepId++}`,
        filePath: violation.file,
        action: 'replace',
        description: `Address architecture violation (severity: ${violation.severity})`,
        riskLevel: violation.severity > 70 ? 'high' : violation.severity > 40 ? 'medium' : 'low',
      });
    }

    return steps;
  }

  private mapSmellToAction(type: string): RefactorStep['action'] {
    const actionMap: Record<string, RefactorStep['action']> = {
      'duplicated-code': 'extract',
      'deep-nesting': 'replace',
      'large-file': 'extract',
      'large-function': 'extract',
      'no-test': 'replace',
      'magic-number': 'replace',
      'unused-import': 'delete',
    };
    return actionMap[type] || 'replace';
  }

  private mapSeverity(severity: string): RefactorStep['riskLevel'] {
    if (severity === 'critical' || severity === 'high') return 'high';
    if (severity === 'medium') return 'medium';
    return 'low';
  }

  private sortByDependencies(steps: RefactorStep[]): RefactorStep[] {
    const graph = new DependencyGraphBuilder();

    for (const step of steps) {
      graph.addNode(step.filePath);
    }

    const lowRiskFirst = steps.filter((s) => s.riskLevel === 'low');
    const mediumRiskFirst = steps.filter((s) => s.riskLevel === 'medium');
    const highRiskFirst = steps.filter((s) => s.riskLevel === 'high');

    return [...lowRiskFirst, ...mediumRiskFirst, ...highRiskFirst];
  }

  private calculatePlanRisk(steps: RefactorStep[]): 'low' | 'medium' | 'high' {
    const highRiskCount = steps.filter((s) => s.riskLevel === 'high').length;
    const mediumRiskCount = steps.filter((s) => s.riskLevel === 'medium').length;

    if (highRiskCount > 0) return 'high';
    if (mediumRiskCount > steps.length / 2) return 'medium';
    return 'low';
  }

  private estimateTime(steps: RefactorStep[]): string {
    const minutesPerStep: Record<string, number> = {
      low: 5,
      medium: 15,
      high: 30,
    };

    let totalMinutes = 0;
    for (const step of steps) {
      totalMinutes += minutesPerStep[step.riskLevel] || 10;
    }

    if (totalMinutes < 60) return `${totalMinutes} minutes`;
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return `${hours}h ${mins}m`;
  }

  generateRollbackPlan(steps: RefactorStep[]): string {
    const files = [...new Set(steps.map((s) => s.filePath))];
    return `Backup location: .refactor-backups/\nFiles to restore: ${files.join(', ')}`;
  }
}
