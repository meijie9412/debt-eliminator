import { Rule, RuleSet, loadRules } from '../../core/rules/index.js';

export interface Violation {
  ruleId: string;
  type: string;
  entity: string;
  location: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  suggestion?: string;
}

export interface RuleEngineResult {
  violations: Violation[];
  analyzedFiles: number;
  analyzedEntities: number;
}

export class RuleEngine {
  private rules: RuleSet[];

  constructor(rulesDir?: string) {
    this.rules = loadRules(rulesDir);
  }

  private createViolation(
    rule: Rule,
    entity: string,
    location: string,
    suggestion?: string
  ): Violation {
    return {
      ruleId: rule.id,
      type: this.rules.find((r) => r.rules.some((ru) => ru.id === rule.id))?.type ?? 'unknown',
      entity,
      location,
      message: rule.message,
      severity: rule.severity,
      suggestion,
    };
  }

  checkNamingConvention(name: string, entity: string, location: string): Violation[] {
    const violations: Violation[] = [];
    const namingRules = this.rules.find((r) => r.type === 'naming-conventions')?.rules ?? [];

    for (const rule of namingRules) {
      if (rule.entity !== entity) continue;
      if (!rule.pattern) continue;

      const regex = new RegExp(rule.pattern);
      if (!regex.test(name)) {
        violations.push(this.createViolation(
          rule,
          entity,
          location,
          this.getNamingSuggestion(entity, name)
        ));
      }
    }

    return violations;
  }

  private getNamingSuggestion(entity: string, currentName: string): string {
    switch (entity) {
      case 'class':
        return `Rename to ${currentName.charAt(0).toUpperCase() + currentName.slice(1)} (PascalCase)`;
      case 'function':
        return `Rename to ${currentName.charAt(0).toLowerCase() + currentName.slice(1)} (camelCase)`;
      case 'interface':
        return `Add 'I' prefix or use PascalCase: ${currentName.charAt(0).toUpperCase() + currentName.slice(1)}`;
      case 'constant':
        return `Use UPPER_SNAKE_CASE: ${currentName.toUpperCase()}`;
      default:
        return `Follow naming conventions for ${entity}`;
    }
  }

  checkFileOrganization(filePath: string): Violation[] {
    const violations: Violation[] = [];
    const fileRules = this.rules.find((r) => r.type === 'file-organization')?.rules ?? [];

    for (const rule of fileRules) {
      if (rule.entity !== 'file') continue;
      if (!rule.pattern) continue;

      const regex = new RegExp(rule.pattern);
      if (!regex.test(filePath)) {
        violations.push(this.createViolation(
          rule,
          'file',
          filePath,
          this.getFileOrganizationSuggestion(filePath)
        ));
      }
    }

    return violations;
  }

  private getFileOrganizationSuggestion(filePath: string): string {
    const parts = filePath.split('/');
    if (parts.length < 2) {
      return 'Consider organizing files into feature directories (components, hooks, utils, types, api, services)';
    }
    return `Move to appropriate feature directory`;
  }

  checkComplexity(
    metric: string,
    value: number,
    entity: string,
    location: string
  ): Violation[] {
    const violations: Violation[] = [];
    const complexityRules = this.rules.find((r) => r.type === 'complexity-thresholds')?.rules ?? [];

    for (const rule of complexityRules) {
      if (rule.entity !== entity) continue;
      if (rule.metric !== metric) continue;
      if (rule.threshold === undefined) continue;

      if (value > rule.threshold) {
        violations.push(this.createViolation(
          rule,
          entity,
          location,
          this.getComplexitySuggestion(metric, value, rule.threshold)
        ));
      }
    }

    return violations;
  }

  private getComplexitySuggestion(metric: string, value: number, threshold: number): string {
    switch (metric) {
      case 'cyclomatic':
        return `Refactor to reduce complexity. Current: ${value}, Threshold: ${threshold}`;
      case 'lines':
        return `Extract smaller functions/files. Current: ${value} exceeds threshold: ${threshold}`;
      case 'methods':
        return `Consider splitting class into smaller components with fewer methods`;
      default:
        return `Reduce ${metric} from ${value} to below ${threshold}`;
    }
  }

  checkDependency(fromModule: string, toModule: string): Violation[] {
    const violations: Violation[] = [];
    const dependencyRules = this.rules.find((r) => r.type === 'dependency-rules')?.rules ?? [];

    for (const rule of dependencyRules) {
      if (rule.direction === 'forbidden') {
        const fromMatch = this.matchModule(fromModule, rule.from ?? '');
        const toMatch = this.matchModule(toModule, rule.to ?? '');

        if (fromMatch && toMatch) {
          violations.push(this.createViolation(
            rule,
            'dependency',
            `${fromModule} -> ${toModule}`,
            `Restructure dependency: ${rule.message}`
          ));
        }
      }
    }

    return violations;
  }

  private matchModule(module: string, pattern: string): boolean {
    if (pattern === '*') return true;
    if (pattern.startsWith('^')) {
      return new RegExp(pattern).test(module);
    }
    return module.startsWith(pattern);
  }

  analyze(targetPath: string): RuleEngineResult {
    const violations: Violation[] = [];
    let analyzedFiles = 0;
    let analyzedEntities = 0;

    // Analyze file organization
    const fileViolations = this.checkFileOrganization(targetPath);
    violations.push(...fileViolations);
    if (fileViolations.length > 0) {
      analyzedFiles++;
    }

    return {
      violations,
      analyzedFiles,
      analyzedEntities,
    };
  }

  getAllViolations(): Violation[] {
    const allViolations: Violation[] = [];
    for (const ruleSet of this.rules) {
      for (const rule of ruleSet.rules) {
        // This would need actual code analysis to populate
        // Placeholder for collecting all rule definitions
      }
    }
    return allViolations;
  }
}
