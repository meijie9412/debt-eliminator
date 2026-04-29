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
export declare class RuleEngine {
    private rules;
    constructor(rulesDir?: string);
    private createViolation;
    checkNamingConvention(name: string, entity: string, location: string): Violation[];
    private getNamingSuggestion;
    checkFileOrganization(filePath: string): Violation[];
    private getFileOrganizationSuggestion;
    checkComplexity(metric: string, value: number, entity: string, location: string): Violation[];
    private getComplexitySuggestion;
    checkDependency(fromModule: string, toModule: string): Violation[];
    private matchModule;
    analyze(targetPath: string): RuleEngineResult;
    getAllViolations(): Violation[];
}
//# sourceMappingURL=rule-engine.d.ts.map