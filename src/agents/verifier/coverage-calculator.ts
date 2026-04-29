import type { VerificationResult } from '../../core/types/index.js';

export interface CoverageResult {
  lines: number;
  linesCovered: number;
  functions: number;
  functionsCovered: number;
  branches: number;
  branchesCovered: number;
  percentage: number;
}

export interface DiffResult {
  before: CoverageResult;
  after: CoverageResult;
  delta: number;
}

export class CoverageCalculator {
  calculateFromLCOV(lcovData: string): CoverageResult {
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

  calculateFromIstanbul(istanbulJson: string): CoverageResult {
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
    } catch {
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

  compare(before: CoverageResult, after: CoverageResult): DiffResult {
    return {
      before,
      after,
      delta: after.percentage - before.percentage,
    };
  }

  private parseLCOV(data: string, prefix: string): Array<{ line: number; hit: number }> {
    const results: Array<{ line: number; hit: number }> = [];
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
