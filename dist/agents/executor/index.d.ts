import type { RefactorStep, TransformResult } from './types.js';
import { codeTransformer } from './code-transformer.js';
import { safeEditor } from './safe-edit.js';
export interface ExecutorConfig {
    backupDir?: string;
    dryRun?: boolean;
    validateAfter?: boolean;
}
export declare class ExecutorAgent {
    private transformer;
    private editor;
    private config;
    constructor(config?: ExecutorConfig);
    execute(step: RefactorStep): Promise<TransformResult>;
    executeBatch(steps: RefactorStep[]): Promise<Map<string, TransformResult>>;
    private dryRun;
    rollback(filePath: string): Promise<{
        success: boolean;
        error?: string;
    }>;
    rollbackAll(): Promise<{
        success: boolean;
        errors: string[];
    }>;
    getTransactionLog(): import("./types.js").TransactionRecord[];
}
export declare const executorAgent: ExecutorAgent;
export { codeTransformer, safeEditor };
export type { RefactorStep, TransformResult, AppliedChange, TransactionRecord } from './types.js';
//# sourceMappingURL=index.d.ts.map