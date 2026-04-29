export class CoverageCalculator {
    calculateFromLCOV(lcovData) {
        const lines = this.parseLCOV(lcovData, 'LH');
        const functions = this.parseLCOV(lcovData, 'FNH');
        const branches = this.parseLCOV(lcovData, 'BRH');
        const linesCovered = lines.filter((l) => l.hit > 0).length;
        const functionsCovered = functions.filter((f) => f.hit > 0).length;
        const branchesCovered = branches.filter((b) => b.hit > 0).length;
        const linePercentage = lines.length > 0 ? (linesCovered / lines.length) * 100 : 0;
        return {
            lines: lines.length,
            linesCovered,
            functions: functions.length,
            functionsCovered,
            branches: branches.length,
            branchesCovered,
            percentage: Math.round(linePercentage * 100) / 100,
        };
    }
    calculateFromIstanbul(istanbulJson) {
        try {
            const data = JSON.parse(istanbulJson);
            const { total } = data;
            const linesPct = parseFloat(total.lines.pct) || 0;
            const functionsPct = parseFloat(total.functions.pct) || 0;
            const branchesPct = parseFloat(total.branches.pct) || 0;
            return {
                lines: total.lines.total || 0,
                linesCovered: total.lines.covered || 0,
                functions: total.functions.total || 0,
                functionsCovered: total.functions.covered || 0,
                branches: total.branches.total || 0,
                branchesCovered: total.branches.covered || 0,
                percentage: linesPct,
            };
        }
        catch {
            return {
                lines: 0,
                linesCovered: 0,
                functions: 0,
                functionsCovered: 0,
                branches: 0,
                branchesCovered: 0,
                percentage: 0,
            };
        }
    }
    compare(before, after) {
        return {
            before,
            after,
            delta: after.percentage - before.percentage,
        };
    }
    parseLCOV(data, prefix) {
        const results = [];
        const regex = new RegExp(`^${prefix}:(\\d+):(\\d+)$`, 'gm');
        let match;
        while ((match = regex.exec(data)) !== null) {
            results.push({
                line: parseInt(match[1], 10),
                hit: parseInt(match[2], 10),
            });
        }
        return results;
    }
}
//# sourceMappingURL=coverage-calculator.js.map