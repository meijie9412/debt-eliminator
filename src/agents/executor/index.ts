import type { RefactorStep, TransformResult } from './types.js';
import { CodeTransformer, codeTransformer } from './code-transformer.js';
import { SafeEditor, safeEditor } from './safe-edit.js';

export interface ExecutorConfig {
  backupDir?: string;
  dryRun?: boolean;
  validateAfter?: boolean;
}

export class ExecutorAgent {
  private transformer: CodeTransformer;
  private editor: SafeEditor;
  private config: ExecutorConfig;

  constructor(config: ExecutorConfig = {}) {
    this.transformer = codeTransformer;
    this.editor = new SafeEditor(config.backupDir || '.refactor-backups');
    this.config = { validateAfter: true, ...config };
  }

  async execute(step: RefactorStep): Promise<TransformResult> {
    if (this.config.dryRun) {
      return this.dryRun(step);
    }

    await this.editor.backupFile(step.filePath);

    const result = await this.transformer.transform(step);

    if (!result.success && result.errors.length > 0) {
      await this.editor.rollback(step.filePath);
      return result;
    }

    if (this.config.validateAfter) {
      const validation = await this.transformer.validateSyntax(step.filePath);
      if (!validation.valid) {
        await this.editor.rollback(step.filePath);
        return {
          success: false,
          filePath: step.filePath,
          changes: result.changes,
          errors: [...result.errors, ...validation.errors],
        };
      }
    }

    return result;
  }

  async executeBatch(steps: RefactorStep[]): Promise<Map<string, TransformResult>> {
    const results = new Map<string, TransformResult>();

    for (const step of steps) {
      const result = await this.execute(step);
      results.set(step.filePath, result);

      if (!result.success) {
        await this.editor.rollbackAll();
        break;
      }
    }

    return results;
  }

  private async dryRun(step: RefactorStep): Promise<TransformResult> {
    const result = await this.transformer.transform(step);
    return {
      ...result,
      errors: result.errors.map((e) => `[DRY RUN] ${e}`),
    };
  }

  async rollback(filePath: string): Promise<{ success: boolean; error?: string }> {
    return this.editor.rollback(filePath);
  }

  async rollbackAll(): Promise<{ success: boolean; errors: string[] }> {
    return this.editor.rollbackAll();
  }

  getTransactionLog() {
    return this.editor.getTransactionLog();
  }
}

export const executorAgent = new ExecutorAgent();

export { codeTransformer, safeEditor };
export type { RefactorStep, TransformResult, AppliedChange, TransactionRecord } from './types.js';
