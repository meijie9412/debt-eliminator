import { codeTransformer } from './code-transformer.js';
import { SafeEditor, safeEditor } from './safe-edit.js';
export class ExecutorAgent {
    transformer;
    editor;
    config;
    constructor(config = {}) {
        this.transformer = codeTransformer;
        this.editor = new SafeEditor(config.backupDir || '.refactor-backups');
        this.config = { validateAfter: true, ...config };
    }
    async execute(step) {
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
    async executeBatch(steps) {
        const results = new Map();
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
    async dryRun(step) {
        const result = await this.transformer.transform(step);
        return {
            ...result,
            errors: result.errors.map((e) => `[DRY RUN] ${e}`),
        };
    }
    async rollback(filePath) {
        return this.editor.rollback(filePath);
    }
    async rollbackAll() {
        return this.editor.rollbackAll();
    }
    getTransactionLog() {
        return this.editor.getTransactionLog();
    }
}
export const executorAgent = new ExecutorAgent();
export { codeTransformer, safeEditor };
//# sourceMappingURL=index.js.map