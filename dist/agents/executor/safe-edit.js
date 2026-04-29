import { copyFileSync, readFileSync, writeFileSync, renameSync, unlinkSync, existsSync } from 'fs';
import { join } from 'path';
export class SafeEditor {
    transactionLog = [];
    backupDir;
    constructor(backupDir = '.refactor-backups') {
        this.backupDir = backupDir;
    }
    async backupFile(filePath) {
        const { mkdirSync } = await import('fs');
        mkdirSync(this.backupDir, { recursive: true });
        const timestamp = Date.now();
        const fileName = filePath.replace(/\//g, '_');
        const backupPath = join(this.backupDir, `${fileName}.${timestamp}.bak`);
        copyFileSync(filePath, backupPath);
        const record = {
            filePath,
            backupPath,
            timestamp,
            changes: [],
        };
        this.transactionLog.push(record);
        return backupPath;
    }
    async applyChanges(filePath, changes) {
        try {
            const content = readFileSync(filePath, 'utf-8');
            const lines = content.split('\n');
            const sortedChanges = [...changes].sort((a, b) => b.lineNumber - a.lineNumber);
            for (const change of sortedChanges) {
                const targetLine = change.lineNumber - 1;
                if (targetLine >= 0 && targetLine < lines.length) {
                    const lineContent = lines[targetLine];
                    const indentation = lineContent.match(/^\s*/)?.[0] || '';
                    const newLines = change.newCode.split('\n');
                    const reindented = newLines
                        .map((line, i) => (i === 0 ? line : indentation + line))
                        .join('\n');
                    lines[targetLine] = reindented;
                }
            }
            writeFileSync(filePath, lines.join('\n'));
            this.updateTransactionRecord(filePath, changes);
            return { success: true };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            return { success: false, error: message };
        }
    }
    async rollback(filePath) {
        const record = this.transactionLog.find((r) => r.filePath === filePath);
        if (!record) {
            return { success: false, error: 'No backup found for file' };
        }
        if (!existsSync(record.backupPath)) {
            return { success: false, error: 'Backup file not found' };
        }
        try {
            renameSync(record.backupPath, filePath);
            this.transactionLog = this.transactionLog.filter((r) => r.filePath !== filePath);
            return { success: true };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            return { success: false, error: message };
        }
    }
    async rollbackAll() {
        const errors = [];
        for (const record of [...this.transactionLog]) {
            const result = await this.rollback(record.filePath);
            if (!result.success && result.error) {
                errors.push(`${record.filePath}: ${result.error}`);
            }
        }
        return { success: errors.length === 0, errors };
    }
    updateTransactionRecord(filePath, changes) {
        const record = this.transactionLog.find((r) => r.filePath === filePath);
        if (record) {
            record.changes.push(...changes);
        }
    }
    getTransactionLog() {
        return [...this.transactionLog];
    }
    async cleanup() {
        const { rmSync } = await import('fs');
        for (const record of this.transactionLog) {
            if (existsSync(record.backupPath)) {
                try {
                    unlinkSync(record.backupPath);
                }
                catch {
                    // Ignore cleanup errors
                }
            }
        }
        this.transactionLog = [];
    }
}
export const safeEditor = new SafeEditor();
//# sourceMappingURL=safe-edit.js.map