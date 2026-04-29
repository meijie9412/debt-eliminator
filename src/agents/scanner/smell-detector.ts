import type { SgNode } from 'ast-grep';
import type { CodeSmell } from '../../core/types/index.js';

export interface SmellContext {
  file: string;
  content: string;
  ast: SgNode;
  maxNestingDepth: number;
  functionStartLine: number;
  functionEndLine: number;
  functionName: string;
}

const NESTING_THRESHOLD = 4;
const FILE_LINES_THRESHOLD = 800;
const FUNCTION_LINES_THRESHOLD = 50;
const MAGIC_NUMBER_THRESHOLD = 3;

export function detectDeepNesting(ctx: SmellContext): CodeSmell | null {
  if (ctx.maxNestingDepth > NESTING_THRESHOLD) {
    return {
      file: ctx.file,
      line: ctx.functionStartLine,
      severity: 'high',
      type: 'deep-nesting',
      description: `Function "${ctx.functionName}" has nesting depth of ${ctx.maxNestingDepth} (threshold: ${NESTING_THRESHOLD})`,
    };
  }
  return null;
}

export function detectLargeFile(content: string, file: string): CodeSmell | null {
  const lineCount = content.split('\n').length;
  if (lineCount > FILE_LINES_THRESHOLD) {
    return {
      file,
      line: 1,
      severity: 'medium',
      type: 'large-file',
      description: `File has ${lineCount} lines (threshold: ${FILE_LINES_THRESHOLD})`,
    };
  }
  return null;
}

export function detectLargeFunction(ctx: SmellContext): CodeSmell | null {
  const functionLines = ctx.functionEndLine - ctx.functionStartLine + 1;
  if (functionLines > FUNCTION_LINES_THRESHOLD) {
    return {
      file: ctx.file,
      line: ctx.functionStartLine,
      severity: 'high',
      type: 'large-function',
      description: `Function "${ctx.functionName}" has ${functionLines} lines (threshold: ${FUNCTION_LINES_THRESHOLD})`,
    };
  }
  return null;
}

export function detectMagicNumbers(ctx: SmellContext): CodeSmell[] {
  const smells: CodeSmell[] = [];
  const MAGIC_NUMBER_PATTERN = /\b([1-9]\d{2,}|0x[0-9A-Fa-f]{2,})\b/g;
  const lines = ctx.content.split('\n');

  for (let i = ctx.functionStartLine - 1; i < ctx.functionEndLine; i++) {
    const line = lines[i];
    if (!line || line.trim().startsWith('//') || line.trim().startsWith('*')) continue;

    let match;
    let count = 0;
    while ((match = MAGIC_NUMBER_PATTERN.exec(line)) !== null) {
      count++;
    }

    if (count >= MAGIC_NUMBER_THRESHOLD) {
      smells.push({
        file: ctx.file,
        line: i + 1,
        severity: 'low',
        type: 'magic-number',
        description: `Line contains ${count} magic numbers (threshold: ${MAGIC_NUMBER_THRESHOLD})`,
      });
    }
  }

  return smells;
}

export function detectMissingTest(
  file: string,
  testDir: string = 'tests'
): CodeSmell | null {
  if (file.endsWith('.test.ts') || file.endsWith('.spec.ts')) {
    return null;
  }

  const isTestFile = file.includes('/tests/') || file.includes('/__tests__/');
  if (isTestFile) return null;

  const normalizedFile = file
    .replace(/^\.\//, '')
    .replace(/^src\//, '');

  const possibleTestPaths = [
    normalizedFile.replace(/(\.ts)$/, '.test.ts'),
    normalizedFile.replace(/(\.ts)$/, '.spec.ts'),
    `tests/${normalizedFile.split('/').pop()!.replace(/(\.ts)$/, '.test.ts')}`,
  ];

  return null;
}

export function detectDuplicatePatterns(
  pattern: string,
  file: string,
  line: number
): CodeSmell | null {
  return null;
}

export function analyzeFunctionNesting(node: SgNode): number {
  let maxDepth = 0;
  let currentDepth = 0;

  function walk(n: SgNode) {
    const kind = n.kind();
    if (kind === 'if' || kind === 'for' || kind === 'while' || kind === 'switch' || kind === 'catch') {
      currentDepth++;
      maxDepth = Math.max(maxDepth, currentDepth);
    }

    for (const child of n.children()) {
      walk(child);
    }

    if (kind === 'if' || kind === 'for' || kind === 'while' || kind === 'switch' || kind === 'catch') {
      currentDepth--;
    }
  }

  walk(node);
  return maxDepth;
}
