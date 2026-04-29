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
export declare function loadRules(rulesDir?: string): RuleSet[];
export declare function getRulesByType(type: string, rulesDir?: string): RuleSet | undefined;
export declare function getAllRules(rulesDir?: string): Rule[];
//# sourceMappingURL=index.d.ts.map