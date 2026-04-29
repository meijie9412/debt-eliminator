export { FileScanner, scanDirectory, type ScanOptions, type ScanResult, type ScanSummary } from './file-scanner.js';
export type { CodeSmell } from '../../core/types/index.js';
export type { SmellContext } from './smell-detector.js';
export { detectDeepNesting, detectLargeFile, detectLargeFunction, detectMagicNumbers, detectMissingTest, detectDuplicatePatterns, } from './smell-detector.js';
import { type ScanSummary, type ScanOptions } from './file-scanner.js';
export interface ScannerConfig {
    directory: string;
    options?: ScanOptions;
    verbose?: boolean;
}
export declare class ScannerAgent {
    private directory;
    private options;
    private verbose;
    constructor(config: ScannerConfig);
    run(): Promise<ScanSummary>;
    formatResults(result: ScanSummary): string;
}
export declare function runScanner(directory: string, options?: ScanOptions, verbose?: boolean): Promise<ScanSummary>;
//# sourceMappingURL=index.d.ts.map