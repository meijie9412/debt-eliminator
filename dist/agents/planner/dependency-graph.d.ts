import type { RefactorStep } from '../executor/types.js';
export interface DependencyNode {
    file: string;
    imports: string[];
    importedBy: string[];
    metrics: {
        lines: number;
        functions: number;
        cyclomaticComplexity: number;
    };
}
export interface DependencyGraph {
    nodes: Map<string, DependencyNode>;
    edges: Array<{
        from: string;
        to: string;
    }>;
}
export interface RefactorPlan {
    steps: RefactorStep[];
    riskLevel: 'low' | 'medium' | 'high';
    rollbackPlan: string;
    estimatedTime: string;
    dependencies: Record<string, string[]>;
}
export declare class DependencyGraphBuilder {
    private graph;
    constructor();
    addNode(file: string, imports?: string[]): void;
    getDependents(file: string): string[];
    getDependencies(file: string): string[];
    topologicalSort(): string[];
    findCycles(): string[][];
}
//# sourceMappingURL=dependency-graph.d.ts.map