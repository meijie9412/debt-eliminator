export { FileScanner, scanDirectory, type ScanOptions, type ScanResult, type ScanSummary } from './file-scanner.js';
export type { CodeSmell } from '../../core/types/index.js';
export type { SmellContext } from './smell-detector.js';
export {
  detectDeepNesting,
  detectLargeFile,
  detectLargeFunction,
  detectMagicNumbers,
  detectMissingTest,
  detectDuplicatePatterns,
} from './smell-detector.js';

import { scanDirectory, type ScanSummary, type ScanOptions } from './file-scanner.js';

export interface ScannerConfig {
  directory: string;
  options?: ScanOptions;
  verbose?: boolean;
}

export class ScannerAgent {
  private directory: string;
  private options: ScanOptions;
  private verbose: boolean;

  constructor(config: ScannerConfig) {
    this.directory = config.directory;
    this.options = config.options || {};
    this.verbose = config.verbose || false;
  }

  async run(): Promise<ScanSummary> {
    if (this.verbose) {
      console.log(`[ScannerAgent] Starting scan of directory: ${this.directory}`);
    }

    const result = await scanDirectory(this.directory, this.options);

    if (this.verbose) {
      console.log(`[ScannerAgent] Scan complete. Found ${result.totalSmells} smells in ${result.totalFiles} files.`);
    }

    return result;
  }

  formatResults(result: ScanSummary): string {
    const lines: string[] = [];
    lines.push('# Code Smell Scan Results');
    lines.push('');
    lines.push(`## Summary`);
    lines.push(`- **Total Files Scanned**: ${result.totalFiles}`);
    lines.push(`- **Total Smells Found**: ${result.totalSmells}`);
    lines.push('');

    if (Object.keys(result.smellsByType).length > 0) {
      lines.push('### Smells by Type');
      for (const [type, count] of Object.entries(result.smellsByType)) {
        lines.push(`- ${type}: ${count}`);
      }
      lines.push('');
    }

    if (Object.keys(result.smellsBySeverity).length > 0) {
      lines.push('### Smells by Severity');
      for (const [severity, count] of Object.entries(result.smellsBySeverity)) {
        lines.push(`- ${severity}: ${count}`);
      }
      lines.push('');
    }

    if (result.results.length > 0) {
      lines.push('## Detailed Results');
      lines.push('');

      for (const fileResult of result.results) {
        lines.push(`### ${fileResult.file}`);
        lines.push('');
        for (const smell of fileResult.smells) {
          lines.push(
            `| ${smell.line} | ${smell.severity.toUpperCase()} | ${smell.type} | ${smell.description} |`
          );
        }
        lines.push('');
      }
    }

    return lines.join('\n');
  }
}

export async function runScanner(
  directory: string,
  options?: ScanOptions,
  verbose: boolean = false
): Promise<ScanSummary> {
  const agent = new ScannerAgent({ directory, options, verbose });
  return agent.run();
}
