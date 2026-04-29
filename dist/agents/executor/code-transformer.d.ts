import type { RefactorStep, TransformResult } from './types.js';
export declare class CodeTransformer {
    transform(step: RefactorStep): Promise<TransformResult>;
    validateSyntax(filePath: string): Promise<{
        valid: boolean;
        errors: string[];
    }>;
}
export declare const codeTransformer: CodeTransformer;
//# sourceMappingURL=code-transformer.d.ts.map