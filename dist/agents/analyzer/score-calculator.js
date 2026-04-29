const DEFAULT_WEIGHTS = {
    errorWeight: 10,
    warningWeight: 5,
    infoWeight: 1,
    maxScore: 100,
};
export class ScoreCalculator {
    weights;
    constructor(weights = {}) {
        this.weights = { ...DEFAULT_WEIGHTS, ...weights };
    }
    calculate(violations, totalEntities = 1) {
        if (totalEntities <= 0) {
            return this.emptyScore();
        }
        const errorCount = violations.filter((v) => v.severity === 'error').length;
        const warningCount = violations.filter((v) => v.severity === 'warning').length;
        const infoCount = violations.filter((v) => v.severity === 'info').length;
        const errorPenalty = errorCount * this.weights.errorWeight;
        const warningPenalty = warningCount * this.weights.warningWeight;
        const infoPenalty = infoCount * this.weights.infoWeight;
        const totalPenalty = errorPenalty + warningPenalty + infoPenalty;
        const normalizedPenalty = Math.min(totalPenalty / totalEntities, this.weights.maxScore);
        const baseScore = this.weights.maxScore - normalizedPenalty;
        const finalScore = Math.max(0, Math.round(baseScore));
        return {
            baseScore: Math.round(baseScore),
            errorPenalty,
            warningPenalty,
            infoPenalty,
            finalScore,
            grade: this.getGrade(finalScore),
        };
    }
    emptyScore() {
        return {
            baseScore: 100,
            errorPenalty: 0,
            warningPenalty: 0,
            infoPenalty: 0,
            finalScore: 100,
            grade: 'A',
        };
    }
    getGrade(score) {
        if (score >= 90)
            return 'A';
        if (score >= 80)
            return 'B';
        if (score >= 70)
            return 'C';
        if (score >= 60)
            return 'D';
        return 'F';
    }
    calculateRiskLevel(score) {
        if (score >= 80)
            return 'low';
        if (score >= 60)
            return 'medium';
        if (score >= 40)
            return 'high';
        return 'critical';
    }
    getPriorityViolations(violations, limit = 10) {
        const severityOrder = { error: 0, warning: 1, info: 2 };
        return [...violations]
            .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
            .slice(0, limit);
    }
    generateSummary(violations) {
        const errors = violations.filter((v) => v.severity === 'error').length;
        const warnings = violations.filter((v) => v.severity === 'warning').length;
        const infos = violations.filter((v) => v.severity === 'info').length;
        const score = this.calculate(violations).finalScore;
        return {
            total: violations.length,
            errors,
            warnings,
            infos,
            riskLevel: this.calculateRiskLevel(score),
        };
    }
}
//# sourceMappingURL=score-calculator.js.map