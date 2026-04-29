import type { SgNode } from 'ast-grep';
import type { CodeSmell } from '../../core/types/index.js';
export interface SmellContext {
    file: string;
    content: string;
    ast: SgNode;
    maxNestingDepth: number;
    functionStartLine: number;
    functionEndLine: number;
    functionName: string;
}
export declare function detectDeepNesting(ctx: SmellContext): CodeSmell | null;
export declare function detectLargeFile(content: string, file: string): CodeSmell | null;
export declare function detectLargeFunction(ctx: SmellContext): CodeSmell | null;
export declare function detectMagicNumbers(ctx: SmellContext): CodeSmell[];
export declare function detectMissingTest(file: string, testDir?: string): CodeSmell | null;
export declare function detectDuplicatePatterns(pattern: string, file: string, line: number): CodeSmell | null;
export declare function analyzeFunctionNesting(node: SgNode): number;
//# sourceMappingURL=smell-detector.d.ts.map