import { loadRules } from '../../core/rules/index.js';
export class RuleEngine {
    rules;
    constructor(rulesDir) {
        this.rules = loadRules(rulesDir);
    }
    createViolation(rule, entity, location, suggestion) {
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
    checkNamingConvention(name, entity, location) {
        const violations = [];
        const namingRules = this.rules.find((r) => r.type === 'naming-conventions')?.rules ?? [];
        for (const rule of namingRules) {
            if (rule.entity !== entity)
                continue;
            if (!rule.pattern)
                continue;
            const regex = new RegExp(rule.pattern);
            if (!regex.test(name)) {
                violations.push(this.createViolation(rule, entity, location, this.getNamingSuggestion(entity, name)));
            }
        }
        return violations;
    }
    getNamingSuggestion(entity, currentName) {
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
    checkFileOrganization(filePath) {
        const violations = [];
        const fileRules = this.rules.find((r) => r.type === 'file-organization')?.rules ?? [];
        for (const rule of fileRules) {
            if (rule.entity !== 'file')
                continue;
            if (!rule.pattern)
                continue;
            const regex = new RegExp(rule.pattern);
            if (!regex.test(filePath)) {
                violations.push(this.createViolation(rule, 'file', filePath, this.getFileOrganizationSuggestion(filePath)));
            }
        }
        return violations;
    }
    getFileOrganizationSuggestion(filePath) {
        const parts = filePath.split('/');
        if (parts.length < 2) {
            return 'Consider organizing files into feature directories (components, hooks, utils, types, api, services)';
        }
        return `Move to appropriate feature directory`;
    }
    checkComplexity(metric, value, entity, location) {
        const violations = [];
        const complexityRules = this.rules.find((r) => r.type === 'complexity-thresholds')?.rules ?? [];
        for (const rule of complexityRules) {
            if (rule.entity !== entity)
                continue;
            if (rule.metric !== metric)
                continue;
            if (rule.threshold === undefined)
                continue;
            if (value > rule.threshold) {
                violations.push(this.createViolation(rule, entity, location, this.getComplexitySuggestion(metric, value, rule.threshold)));
            }
        }
        return violations;
    }
    getComplexitySuggestion(metric, value, threshold) {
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
    checkDependency(fromModule, toModule) {
        const violations = [];
        const dependencyRules = this.rules.find((r) => r.type === 'dependency-rules')?.rules ?? [];
        for (const rule of dependencyRules) {
            if (rule.direction === 'forbidden') {
                const fromMatch = this.matchModule(fromModule, rule.from ?? '');
                const toMatch = this.matchModule(toModule, rule.to ?? '');
                if (fromMatch && toMatch) {
                    violations.push(this.createViolation(rule, 'dependency', `${fromModule} -> ${toModule}`, `Restructure dependency: ${rule.message}`));
                }
            }
        }
        return violations;
    }
    matchModule(module, pattern) {
        if (pattern === '*')
            return true;
        if (pattern.startsWith('^')) {
            return new RegExp(pattern).test(module);
        }
        return module.startsWith(pattern);
    }
    analyze(targetPath) {
        const violations = [];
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
    getAllViolations() {
        const allViolations = [];
        for (const ruleSet of this.rules) {
            for (const rule of ruleSet.rules) {
                // This would need actual code analysis to populate
                // Placeholder for collecting all rule definitions
            }
        }
        return allViolations;
    }
}
//# sourceMappingURL=rule-engine.js.map