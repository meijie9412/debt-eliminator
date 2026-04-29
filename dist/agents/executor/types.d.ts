export interface RefactorStep {
    filePath: string;
    oldCode: string;
    newCode: string;
    description: string;
}
export interface TransformResult {
    success: boolean;
    filePath: string;
    changes: AppliedChange[];
    errors: string[];
}
export interface AppliedChange {
    oldCode: string;
    newCode: string;
    lineNumber: number;
}
export interface TransactionRecord {
    filePath: string;
    backupPath: string;
    timestamp: number;
    changes: AppliedChange[];
}
//# sourceMappingURL=types.d.ts.map