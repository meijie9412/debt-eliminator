import { exec } from 'child_process';
import { promisify } from 'util';
const execAsync = promisify(exec);
export class TestRunner {
    timeout;
    constructor(timeout = 120000) {
        this.timeout = timeout;
    }
    async runTests(command, projectPath) {
        const startTime = Date.now();
        try {
            const { stdout, stderr } = await execAsync(command, {
                cwd: projectPath,
                timeout: this.timeout,
                killSignal: 'SIGKILL',
            });
            const duration = Date.now() - startTime;
            const parsed = this.parseOutput(stdout, stderr);
            return {
                ...parsed,
                duration,
                error: undefined,
            };
        }
        catch (error) {
            const duration = Date.now() - startTime;
            const err = error;
            if (err.message?.includes('ENOTFOUND') || err.message?.includes('ENOENT')) {
                return {
                    passed: 0,
                    failed: 0,
                    skipped: 0,
                    total: 0,
                    duration,
                    tests: [],
                    error: `Test command not found: ${command}`,
                };
            }
            if (err.message?.includes('timeout')) {
                return {
                    passed: 0,
                    failed: 0,
                    skipped: 0,
                    total: 0,
                    duration,
                    tests: [],
                    error: `Test command timed out after ${this.timeout}ms`,
                };
            }
            const parsed = this.parseOutput(err.stdout || '', err.stderr || '');
            return {
                ...parsed,
                duration,
                error: parsed.tests.length === 0 ? err.message : undefined,
            };
        }
    }
    parseOutput(stdout, stderr) {
        const combined = stdout + stderr;
        const tests = [];
        if (combined.includes('vitest') || combined.includes('VITEST')) {
            return this.parseVitestOutput(combined);
        }
        if (combined.includes('jest') || combined.includes('JEST')) {
            return this.parseJestOutput(combined);
        }
        if (combined.includes('mocha') || combined.includes('MOCHA')) {
            return this.parseMochaOutput(combined);
        }
        const passedMatch = combined.match(/(\d+) passed/);
        const failedMatch = combined.match(/(\d+) failed/);
        const skippedMatch = combined.match(/(\d+) skipped/);
        const passed = passedMatch ? parseInt(passedMatch[1], 10) : 0;
        const failed = failedMatch ? parseInt(failedMatch[1], 10) : 0;
        const skipped = skippedMatch ? parseInt(skippedMatch[1], 10) : 0;
        return {
            passed,
            failed,
            skipped,
            total: passed + failed + skipped,
            tests,
        };
    }
    parseVitestOutput(output) {
        const tests = [];
        const testRegex = /✓|✗|×|pass|fail|skip/i;
        const lines = output.split('\n');
        let passed = 0;
        let failed = 0;
        let skipped = 0;
        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('✓') || trimmed.includes(' pass')) {
                passed++;
                const nameMatch = trimmed.match(/^\s*([^(]+)/);
                if (nameMatch) {
                    tests.push({ name: nameMatch[1].trim(), status: 'passed', duration: 0 });
                }
            }
            else if (trimmed.startsWith('✗') || trimmed.startsWith('×') || trimmed.includes(' fail')) {
                failed++;
                const nameMatch = trimmed.match(/^\s*([^(]+)/);
                if (nameMatch) {
                    tests.push({ name: nameMatch[1].trim(), status: 'failed', duration: 0 });
                }
            }
            else if (trimmed.includes('skip')) {
                skipped++;
            }
        }
        const passMatch = output.match(/(\d+) passed/);
        const failMatch = output.match(/(\d+) failed/);
        const skipMatch = output.match(/(\d+) skipped/);
        if (passMatch)
            passed = parseInt(passMatch[1], 10);
        if (failMatch)
            failed = parseInt(failMatch[1], 10);
        if (skipMatch)
            skipped = parseInt(skipMatch[1], 10);
        return {
            passed,
            failed,
            skipped,
            total: passed + failed + skipped,
            tests,
        };
    }
    parseJestOutput(output) {
        const tests = [];
        const passMatch = output.match(/Tests:\s+(\d+)\s+passed/);
        const failMatch = output.match(/(\d+)\s+failed/);
        const skipMatch = output.match(/(\d+)\s+skipped/);
        const passed = passMatch ? parseInt(passMatch[1], 10) : 0;
        const failed = failMatch ? parseInt(failMatch[1], 10) : 0;
        const skipped = skipMatch ? parseInt(skipMatch[1], 10) : 0;
        const testNameRegex = /✓|✗|pass|fail/i;
        const lines = output.split('\n');
        for (const line of lines) {
            if (testNameRegex.test(line)) {
                const nameMatch = line.match(/^\s*([A-Za-z].+?)(?:\s+\d+m?s)?\s*$/);
                if (nameMatch) {
                    const status = line.includes('✓') || line.includes('pass') ? 'passed' : 'failed';
                    tests.push({ name: nameMatch[1].trim(), status, duration: 0 });
                }
            }
        }
        return {
            passed,
            failed,
            skipped,
            total: passed + failed + skipped,
            tests,
        };
    }
    parseMochaOutput(output) {
        const tests = [];
        const passMatch = output.match(/(\d+)\s+passing/);
        const failMatch = output.match(/(\d+)\s+failing/);
        const passed = passMatch ? parseInt(passMatch[1], 10) : 0;
        const failed = failMatch ? parseInt(failMatch[1], 10) : 0;
        const specRegex = /\s+\d+\)\s+(.+)/;
        const lines = output.split('\n');
        for (const line of lines) {
            const match = line.match(specRegex);
            if (match) {
                tests.push({ name: match[1].trim(), status: 'failed', duration: 0 });
            }
        }
        return {
            passed,
            failed,
            skipped: 0,
            total: passed + failed,
            tests,
        };
    }
}
//# sourceMappingURL=test-runner.js.map