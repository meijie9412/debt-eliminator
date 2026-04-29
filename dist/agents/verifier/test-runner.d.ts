import type { TestResult } from './types.js';
export declare class TestRunner {
    private timeout;
    constructor(timeout?: number);
    runTests(command: string, projectPath: string): Promise<TestResult>;
    private parseOutput;
    private parseVitestOutput;
    private parseJestOutput;
    private parseMochaOutput;
}
//# sourceMappingURL=test-runner.d.ts.map