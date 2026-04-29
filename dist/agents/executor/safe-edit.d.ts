import type { TransactionRecord, AppliedChange } from './types.js';
export declare class SafeEditor {
    private transactionLog;
    private backupDir;
    constructor(backupDir?: string);
    backupFile(filePath: string): Promise<string>;
    applyChanges(filePath: string, changes: AppliedChange[]): Promise<{
        success: boolean;
        error?: string;
    }>;
    rollback(filePath: string): Promise<{
        success: boolean;
        error?: string;
    }>;
    rollbackAll(): Promise<{
        success: boolean;
        errors: string[];
    }>;
    private updateTransactionRecord;
    getTransactionLog(): TransactionRecord[];
    cleanup(): Promise<void>;
}
export declare const safeEditor: SafeEditor;
//# sourceMappingURL=safe-edit.d.ts.map