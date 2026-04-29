import { copyFileSync, readFileSync, writeFileSync, renameSync, unlinkSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import type { TransactionRecord, AppliedChange } from './types.js';

export class SafeEditor {
  private transactionLog: TransactionRecord[] = [];
  private backupDir: string;

  constructor(backupDir: string = '.refactor-backups') {
    this.backupDir = backupDir;
  }

  async backupFile(filePath: string): Promise<string> {
    const { mkdirSync } = await import('fs');
    mkdirSync(this.backupDir, { recursive: true });

    const timestamp = Date.now();
    const fileName = filePath.replace(/\//g, '_');
    const backupPath = join(this.backupDir, `${fileName}.${timestamp}.bak`);

    copyFileSync(filePath, backupPath);

    const record: TransactionRecord = {
      filePath,
      backupPath,
      timestamp,
      changes: [],
    };

    this.transactionLog.push(record);
    return backupPath;
  }

  async applyChanges(
    filePath: string,
    changes: AppliedChange[]
  ): Promise<{ success: boolean; error?: string }> {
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
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { success: false, error: message };
    }
  }

  async rollback(filePath: string): Promise<{ success: boolean; error?: string }> {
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
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { success: false, error: message };
    }
  }

  async rollbackAll(): Promise<{ success: boolean; errors: string[] }> {
    const errors: string[] = [];

    for (const record of [...this.transactionLog]) {
      const result = await this.rollback(record.filePath);
      if (!result.success && result.error) {
        errors.push(`${record.filePath}: ${result.error}`);
      }
    }

    return { success: errors.length === 0, errors };
  }

  private updateTransactionRecord(filePath: string, changes: AppliedChange[]): void {
    const record = this.transactionLog.find((r) => r.filePath === filePath);
    if (record) {
      record.changes.push(...changes);
    }
  }

  getTransactionLog(): TransactionRecord[] {
    return [...this.transactionLog];
  }

  async cleanup(): Promise<void> {
    const { rmSync } = await import('fs');
    for (const record of this.transactionLog) {
      if (existsSync(record.backupPath)) {
        try {
          unlinkSync(record.backupPath);
        } catch {
          // Ignore cleanup errors
        }
      }
    }
    this.transactionLog = [];
  }
}

export const safeEditor = new SafeEditor();
