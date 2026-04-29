import * as fs from 'fs/promises';
export class CodeTransformer {
    async transform(step) {
        const changes = [];
        const errors = [];
        try {
            const content = await fs.readFile(step.filePath, 'utf-8');
            const oldCode = step.oldCode || '';
            if (!oldCode) {
                errors.push('No old code pattern provided');
                return { success: false, filePath: step.filePath, changes, errors };
            }
            if (content.includes(oldCode)) {
                const newCode = step.newCode || '';
                const updated = content.replace(oldCode, newCode);
                await fs.writeFile(step.filePath, updated, 'utf-8');
                const lineNumber = content.split(oldCode)[0].split('\n').length;
                changes.push({
                    oldCode,
                    newCode,
                    lineNumber,
                });
            }
            else {
                errors.push(`Pattern not found in ${step.filePath}`);
                return { success: false, filePath: step.filePath, changes, errors };
            }
            return { success: true, filePath: step.filePath, changes, errors };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            errors.push(`Transform failed: ${message}`);
            return { success: false, filePath: step.filePath, changes, errors };
        }
    }
    async validateSyntax(filePath) {
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            // Basic syntax check - look for obvious issues
            const errors = [];
            // Check for unbalanced braces
            const openBraces = (content.match(/{/g) || []).length;
            const closeBraces = (content.match(/}/g) || []).length;
            if (openBraces !== closeBraces) {
                errors.push('Unbalanced braces detected');
            }
            return { valid: errors.length === 0, errors };
        }
        catch {
            return { valid: false, errors: ['Could not read file'] };
        }
    }
}
export const codeTransformer = new CodeTransformer();
//# sourceMappingURL=code-transformer.js.map