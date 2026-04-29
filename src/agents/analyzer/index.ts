import { RuleEngine, Violation } from './rule-engine.js';
import { ScoreCalculator, ScoreBreakdown } from './score-calculator.js';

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

export class Analyzer {
  private ruleEngine: RuleEngine;
  private scoreCalculator: ScoreCalculator;
  private maxViolations: number;

  constructor(config: AnalyzerConfig = {}) {
    this.ruleEngine = new RuleEngine(config.rulesDir);
    this.scoreCalculator = new ScoreCalculator(config.scoringWeights);
    this.maxViolations = config.maxViolations ?? 100;
  }

  analyze(targetPath: string): AnalysisResult {
    const analysisResult = this.ruleEngine.analyze(targetPath);
    return this.createAnalysisResult(analysisResult.violations);
  }

  analyzeViolations(violations: Violation[]): AnalysisResult {
    return this.createAnalysisResult(violations);
  }

  private createAnalysisResult(violations: Violation[]): AnalysisResult {
    const limitedViolations = violations.slice(0, this.maxViolations);
    const breakdown = this.scoreCalculator.calculate(limitedViolations);
    const summary = this.scoreCalculator.generateSummary(limitedViolations);
    const recommendations = this.generateRecommendations(limitedViolations);

    return {
      score: breakdown.finalScore,
      grade: breakdown.grade,
      riskLevel: this.scoreCalculator.calculateRiskLevel(breakdown.finalScore),
      violations: limitedViolations,
      breakdown,
      summary,
      recommendations,
    };
  }

  private generateRecommendations(violations: Violation[]): string[] {
    const recommendations: string[] = [];
    const groupedByType = new Map<string, Violation[]>();

    for (const violation of violations) {
      const existing = groupedByType.get(violation.type) ?? [];
      existing.push(violation);
      groupedByType.set(violation.type, existing);
    }

    for (const [type, typeViolations] of groupedByType) {
      const count = typeViolations.length;
      switch (type) {
        case 'naming-conventions':
          recommendations.push(
            `Address ${count} naming convention violation(s) - ensure consistent naming across codebase`
          );
          break;
        case 'file-organization':
          recommendations.push(
            `Reorganize ${count} file(s) into appropriate feature directories`
          );
          break;
        case 'complexity-thresholds':
          recommendations.push(
            `Reduce complexity in ${count} location(s) - consider refactoring large functions/classes`
          );
          break;
        case 'dependency-rules':
          recommendations.push(
            `Fix ${count} dependency violation(s) - restructure module dependencies`
          );
          break;
        default:
          recommendations.push(`Address ${count} ${type} violation(s)`);
      }
    }

    return recommendations;
  }

  checkNaming(name: string, entity: string, location: string): Violation[] {
    return this.ruleEngine.checkNamingConvention(name, entity, location);
  }

  checkFileOrganization(filePath: string): Violation[] {
    return this.ruleEngine.checkFileOrganization(filePath);
  }

  checkComplexity(metric: string, value: number, entity: string, location: string): Violation[] {
    return this.ruleEngine.checkComplexity(metric, value, entity, location);
  }

  checkDependency(fromModule: string, toModule: string): Violation[] {
    return this.ruleEngine.checkDependency(fromModule, toModule);
  }
}

export { RuleEngine, Violation } from './rule-engine.js';
export { ScoreCalculator, ScoreBreakdown, ScoreBreakdown as ScoreResult } from './score-calculator.js';
