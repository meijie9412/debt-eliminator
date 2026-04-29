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
export declare class CoverageCalculator {
    calculateFromLCOV(lcovData: string): CoverageResult;
    calculateFromIstanbul(istanbulJson: string): CoverageResult;
    compare(before: CoverageResult, after: CoverageResult): DiffResult;
    private parseLCOV;
}
//# sourceMappingURL=coverage-calculator.d.ts.map