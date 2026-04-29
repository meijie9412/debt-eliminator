import { glob } from 'glob';
import * as path from 'path';
import * as fs from 'fs/promises';
import { detectDeepNesting, detectLargeFile, detectLargeFunction, detectMagicNumbers, detectMissingTest, } from './smell-detector.js';
function detectFunctions(content) {
    const functions = [];
    const lines = content.split('\n');
    // Match function declarations
    const funcRegex = /^(?:export\s+)?(?:async\s+)?function\s+(\w+)|(\w+)\s*[=:]\s*(?:async\s+)?(?:\([^)]*\)|[^=])\s*=>|method_definition\s*$/gm;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        // function declarations
        const funcMatch = line.match(/^(?:export\s+)?(?:async\s+)?function\s+(\w+)/);
        if (funcMatch) {
            const start = i;
            let end = i;
            let braceCount = 0;
            let foundOpen = false;
            for (let j = i; j < lines.length; j++) {
                braceCount += (lines[j].match(/{/g) || []).length;
                braceCount -= (lines[j].match(/}/g) || []).length;
                if (braceCount > 0)
                    foundOpen = true;
                if (foundOpen && braceCount === 0) {
                    end = j;
                    break;
                }
            }
            functions.push({ start, end, name: funcMatch[1] });
        }
        // arrow functions and method definitions
        const arrowMatch = line.match(/^.*?(\w+)\s*[=:]\s*.*?=>.*?{?/);
        if (arrowMatch && !line.includes('function')) {
            const start = i;
            let end = i;
            let braceCount = 0;
            let foundOpen = false;
            for (let j = i; j < lines.length; j++) {
                braceCount += (lines[j].match(/{/g) || []).length;
                braceCount -= (lines[j].match(/}/g) || []).length;
                if (braceCount > 0)
                    foundOpen = true;
                if (foundOpen && braceCount === 0) {
                    end = j;
                    break;
                }
            }
            functions.push({ start, end, name: arrowMatch[1] || 'anonymous' });
        }
    }
    return functions;
}
function countNestingDepth(lines, start, end) {
    let maxDepth = 0;
    let currentDepth = 0;
    for (let i = start; i <= end && i < lines.length; i++) {
        const line = lines[i];
        currentDepth += (line.match(/{/g) || []).length;
        maxDepth = Math.max(maxDepth, currentDepth);
        currentDepth -= (line.match(/}/g) || []).length;
    }
    return maxDepth;
}
export class FileScanner {
    includePatterns;
    excludePatterns;
    testDir;
    constructor(options = {}) {
        this.includePatterns = options.includePatterns || ['**/*.ts', '**/*.js'];
        this.excludePatterns = options.excludePatterns || ['**/node_modules/**', '**/dist/**', '**/build/**'];
        this.testDir = options.testDir || 'tests';
    }
    async scanFile(filePath) {
        const smells = [];
        const content = await fs.readFile(filePath, 'utf-8');
        const lines = content.split('\n');
        // Check large file
        const largeFile = detectLargeFile(content, filePath);
        if (largeFile)
            smells.push(largeFile);
        // Check missing test
        const missingTest = detectMissingTest(filePath, this.testDir);
        if (missingTest)
            smells.push(missingTest);
        // Analyze functions
        const functions = detectFunctions(content);
        for (const func of functions) {
            const funcLines = lines.slice(func.start, func.end + 1).join('\n');
            const funcContent = lines.slice(func.start, func.end + 1).join('\n');
            const nestingDepth = countNestingDepth(lines, func.start, func.end);
            const ctx = {
                file: filePath,
                content: funcContent,
                ast: {},
                maxNestingDepth: nestingDepth,
                functionStartLine: func.start + 1,
                functionEndLine: func.end + 1,
                functionName: func.name,
            };
            const deepNesting = detectDeepNesting(ctx);
            if (deepNesting)
                smells.push(deepNesting);
            const largeFunc = detectLargeFunction(ctx);
            if (largeFunc)
                smells.push(largeFunc);
            const magicNums = detectMagicNumbers(ctx);
            smells.push(...magicNums);
        }
        return {
            file: filePath,
            smells,
            metrics: {
                lines: lines.length,
                functions: functions.length,
                cyclomaticComplexity: functions.length * 2,
            },
        };
    }
    async findFiles(dir) {
        const allFiles = [];
        for (const pattern of this.includePatterns) {
            const fullPattern = path.join(dir, pattern);
            const files = await glob(fullPattern, { absolute: true, ignore: this.excludePatterns });
            allFiles.push(...files);
        }
        return [...new Set(allFiles)];
    }
    async scan(dir) {
        const files = await this.findFiles(dir);
        const results = [];
        const smellsByType = {};
        const smellsBySeverity = {};
        for (const file of files) {
            const result = await this.scanFile(file);
            results.push(result);
            for (const smell of result.smells) {
                smellsByType[smell.type] = (smellsByType[smell.type] || 0) + 1;
                smellsBySeverity[smell.severity] = (smellsBySeverity[smell.severity] || 0) + 1;
            }
        }
        return {
            totalFiles: files.length,
            totalSmells: results.reduce((sum, r) => sum + r.smells.length, 0),
            results,
            smellsByType,
            smellsBySeverity,
        };
    }
}
export async function scanDirectory(dir, options = {}) {
    const scanner = new FileScanner(options);
    return scanner.scan(dir);
}
//# sourceMappingURL=file-scanner.js.map