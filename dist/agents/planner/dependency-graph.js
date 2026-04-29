export class DependencyGraphBuilder {
    graph;
    constructor() {
        this.graph = {
            nodes: new Map(),
            edges: [],
        };
    }
    addNode(file, imports = []) {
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
    getDependents(file) {
        const node = this.graph.nodes.get(file);
        return node?.importedBy || [];
    }
    getDependencies(file) {
        const node = this.graph.nodes.get(file);
        return node?.imports || [];
    }
    topologicalSort() {
        const visited = new Set();
        const result = [];
        const visit = (file) => {
            if (visited.has(file))
                return;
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
    findCycles() {
        const cycles = [];
        const visited = new Set();
        const recursionStack = new Set();
        const path = [];
        const dfs = (file) => {
            visited.add(file);
            recursionStack.add(file);
            path.push(file);
            const node = this.graph.nodes.get(file);
            if (node) {
                for (const dep of node.imports) {
                    if (!visited.has(dep)) {
                        dfs(dep);
                    }
                    else if (recursionStack.has(dep)) {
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
//# sourceMappingURL=dependency-graph.js.map