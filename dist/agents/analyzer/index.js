import { RuleEngine } from './rule-engine.js';
import { ScoreCalculator } from './score-calculator.js';
export class Analyzer {
    ruleEngine;
    scoreCalculator;
    maxViolations;
    constructor(config = {}) {
        this.ruleEngine = new RuleEngine(config.rulesDir);
        this.scoreCalculator = new ScoreCalculator(config.scoringWeights);
        this.maxViolations = config.maxViolations ?? 100;
    }
    analyze(targetPath) {
        const analysisResult = this.ruleEngine.analyze(targetPath);
        return this.createAnalysisResult(analysisResult.violations);
    }
    analyzeViolations(violations) {
        return this.createAnalysisResult(violations);
    }
    createAnalysisResult(violations) {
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
    generateRecommendations(violations) {
        const recommendations = [];
        const groupedByType = new Map();
        for (const violation of violations) {
            const existing = groupedByType.get(violation.type) ?? [];
            existing.push(violation);
            groupedByType.set(violation.type, existing);
        }
        for (const [type, typeViolations] of groupedByType) {
            const count = typeViolations.length;
            switch (type) {
                case 'naming-conventions':
                    recommendations.push(`Address ${count} naming convention violation(s) - ensure consistent naming across codebase`);
                    break;
                case 'file-organization':
                    recommendations.push(`Reorganize ${count} file(s) into appropriate feature directories`);
                    break;
                case 'complexity-thresholds':
                    recommendations.push(`Reduce complexity in ${count} location(s) - consider refactoring large functions/classes`);
                    break;
                case 'dependency-rules':
                    recommendations.push(`Fix ${count} dependency violation(s) - restructure module dependencies`);
                    break;
                default:
                    recommendations.push(`Address ${count} ${type} violation(s)`);
            }
        }
        return recommendations;
    }
    checkNaming(name, entity, location) {
        return this.ruleEngine.checkNamingConvention(name, entity, location);
    }
    checkFileOrganization(filePath) {
        return this.ruleEngine.checkFileOrganization(filePath);
    }
    checkComplexity(metric, value, entity, location) {
        return this.ruleEngine.checkComplexity(metric, value, entity, location);
    }
    checkDependency(fromModule, toModule) {
        return this.ruleEngine.checkDependency(fromModule, toModule);
    }
}
export { RuleEngine } from './rule-engine.js';
export { ScoreCalculator } from './score-calculator.js';
//# sourceMappingURL=index.js.map