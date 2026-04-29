import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const __dirname = dirname(fileURLToPath(import.meta.url));
export function loadRules(rulesDir = __dirname) {
    const files = readdirSync(rulesDir).filter((f) => f.endsWith('.json') && f !== 'index.json');
    return files.map((file) => {
        const content = readFileSync(join(rulesDir, file), 'utf-8');
        return JSON.parse(content);
    });
}
export function getRulesByType(type, rulesDir) {
    const allRules = loadRules(rulesDir);
    return allRules.find((r) => r.type === type);
}
export function getAllRules(rulesDir) {
    return loadRules(rulesDir).flatMap((rs) => rs.rules);
}
//# sourceMappingURL=index.js.map