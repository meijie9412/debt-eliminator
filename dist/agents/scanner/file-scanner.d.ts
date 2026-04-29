import type { CodeSmell } from '../../core/types/index.js';
export interface ScanOptions {
    includePatterns?: string[];
    excludePatterns?: string[];
    testDir?: string;
}
export interface ScanResult {
    file: string;
    smells: CodeSmell[];
    metrics: {
        lines: number;
        functions: number;
        cyclomaticComplexity: number;
    };
}
export interface ScanSummary {
    totalFiles: number;
    totalSmells: number;
    results: ScanResult[];
    smellsByType: Record<string, number>;
    smellsBySeverity: Record<string, number>;
}
export declare class FileScanner {
    private includePatterns;
    private excludePatterns;
    private testDir;
    constructor(options?: ScanOptions);
    scanFile(filePath: string): Promise<ScanResult>;
    private findFiles;
    scan(dir: string): Promise<ScanSummary>;
}
export declare function scanDirectory(dir: string, options?: ScanOptions): Promise<ScanSummary>;
//# sourceMappingURL=file-scanner.d.ts.map