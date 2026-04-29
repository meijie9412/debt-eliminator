import type { CodeSmell, ArchitectureViolation } from '../../core/types/index.js';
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
  edges: Array<{ from: string; to: string }>;
}

export interface RefactorPlan {
  steps: RefactorStep[];
  riskLevel: 'low' | 'medium' | 'high';
  rollbackPlan: string;
  estimatedTime: string;
  dependencies: Record<string, string[]>;
}

export class DependencyGraphBuilder {
  private graph: DependencyGraph;

  constructor() {
    this.graph = {
      nodes: new Map(),
      edges: [],
    };
  }

  addNode(file: string, imports: string[] = []): void {
    if (!this.graph.nodes.has(file)) {
      this.graph.nodes.set(file, {
        file,
        imports,
        importedBy: [],
        metrics: { lines: 0, functions: 0, cyclomaticComplexity: 0 },
      });
    }

    for (const imported of imports) {
      this.graph.edges.push({ from: file, to: imported });

      const importedNode = this.graph.nodes.get(imported);
      if (importedNode) {
        importedNode.importedBy.push(file);
      }
    }
  }

  getDependents(file: string): string[] {
    const node = this.graph.nodes.get(file);
    return node?.importedBy || [];
  }

  getDependencies(file: string): string[] {
    const node = this.graph.nodes.get(file);
    return node?.imports || [];
  }

  topologicalSort(): string[] {
    const visited = new Set<string>();
    const result: string[] = [];

    const visit = (file: string) => {
      if (visited.has(file)) return;
      visited.add(file);

      const node = this.graph.nodes.get(file);
      if (node) {
        for (const dep of node.imports) {
          visit(dep);
        }
      }

      result.push(file);
    };

    for (const file of this.graph.nodes.keys()) {
      visit(file);
    }

    return result;
  }

  findCycles(): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const path: string[] = [];

    const dfs = (file: string): void => {
      visited.add(file);
      recursionStack.add(file);
      path.push(file);

      const node = this.graph.nodes.get(file);
      if (node) {
        for (const dep of node.imports) {
          if (!visited.has(dep)) {
            dfs(dep);
          } else if (recursionStack.has(dep)) {
            const cycleStart = path.indexOf(dep);
            cycles.push(path.slice(cycleStart));
          }
        }
      }

      path.pop();
      recursionStack.delete(file);
    };

    for (const file of this.graph.nodes.keys()) {
      if (!visited.has(file)) {
        dfs(file);
      }
    }

    return cycles;
  }
}
