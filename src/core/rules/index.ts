import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export interface Rule {
  id: string;
  pattern?: string;
  threshold?: number;
  entity: string;
  metric?: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  direction?: 'forbidden' | 'allowed';
  from?: string;
  to?: string;
}

export interface RuleSet {
  type: string;
  rules: Rule[];
}

export function loadRules(rulesDir: string = __dirname): RuleSet[] {
  const files = readdirSync(rulesDir).filter(
    (f) => f.endsWith('.json') && f !== 'index.json'
  );

  return files.map((file) => {
    const content = readFileSync(join(rulesDir, file), 'utf-8');
    return JSON.parse(content) as RuleSet;
  });
}

export function getRulesByType(type: string, rulesDir?: string): RuleSet | undefined {
  const allRules = loadRules(rulesDir);
  return allRules.find((r) => r.type === type);
}

export function getAllRules(rulesDir?: string): Rule[] {
  return loadRules(rulesDir).flatMap((rs) => rs.rules);
}
