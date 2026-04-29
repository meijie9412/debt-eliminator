#!/usr/bin/env node
import { ScannerAgent } from '../agents/scanner/index.js';
import { Analyzer } from '../agents/analyzer/index.js';
import { PlannerAgent } from '../agents/planner/index.js';
import { ExecutorAgent } from '../agents/executor/index.js';
import { VerifierAgent } from '../agents/verifier/index.js';
function parseArgs(argv) {
    const [command, targetPath, ...args] = argv.slice(2);
    const options = {
        verbose: args.includes('--verbose') || args.includes('-v'),
        output: extractArg(args, '--output', '-o'),
        dryRun: args.includes('--dry-run'),
        minCoverage: extractNumArg(args, '--min-coverage'),
    };
    return {
        command: command || 'run',
        path: targetPath || '.',
        options,
    };
}
function extractArg(args, long, short) {
    const idx = args.indexOf(long);
    if (idx >= 0 && idx + 1 < args.length)
        return args[idx + 1];
    if (short) {
        const sidx = args.indexOf(short);
        if (sidx >= 0 && sidx + 1 < args.length)
            return args[sidx + 1];
    }
    return undefined;
}
function extractNumArg(args, flag) {
    const idx = args.indexOf(flag);
    if (idx >= 0 && idx + 1 < args.length) {
        const val = parseFloat(args[idx + 1]);
        return isNaN(val) ? undefined : val;
    }
    return undefined;
}
async function main() {
    const config = parseArgs(process.argv);
    console.log(`[DebtEliminator] Command: ${config.command}`);
    console.log(`[DebtEliminator] Path: ${config.path}`);
    if (config.options.verbose)
        console.log(`[DebtEliminator] Verbose mode enabled`);
    switch (config.command) {
        case 'scan': {
            const scanner = new ScannerAgent({ directory: config.path, verbose: config.options.verbose });
            const result = await scanner.run();
            console.log('\n=== Scan Results ===');
            console.log(`Files: ${result.totalFiles}, Smells: ${result.totalSmells}`);
            if (config.options.output) {
                const fs = await import('fs/promises');
                await fs.writeFile(config.options.output, JSON.stringify(result, null, 2));
                console.log(`Results written to ${config.options.output}`);
            }
            break;
        }
        case 'analyze': {
            const analyzer = new Analyzer({ rulesDir: './src/core/rules' });
            const result = analyzer.analyze(config.path);
            console.log('\n=== Analysis Results ===');
            console.log(`Score: ${result.score} (Grade: ${result.grade})`);
            console.log(`Risk Level: ${result.riskLevel}`);
            console.log(`Violations: ${result.summary.total}`);
            if (config.options.verbose) {
                result.recommendations.forEach((r) => console.log(`- ${r}`));
            }
            break;
        }
        case 'plan': {
            const planner = new PlannerAgent();
            const scanner = new ScannerAgent({ directory: config.path });
            const scanResult = await scanner.run();
            const allSmells = scanResult.results.flatMap((r) => r.smells);
            const plan = planner.createPlan(allSmells, [], { overall: 50, smells: allSmells, violations: [], grade: 'C' });
            console.log('\n=== Refactor Plan ===');
            console.log(`Steps: ${plan.steps.length}`);
            console.log(`Risk Level: ${plan.riskLevel}`);
            console.log(`Estimated Time: ${plan.estimatedTime}`);
            plan.steps.forEach((s) => console.log(`- [${s.riskLevel}] ${s.filePath}: ${s.description}`));
            break;
        }
        case 'execute': {
            const executor = new ExecutorAgent({ dryRun: config.options.dryRun });
            console.log(`[Executor] Dry run: ${config.options.dryRun}`);
            console.log('[Executor] No plan file provided - use "run" command for full workflow');
            break;
        }
        case 'verify': {
            const verifier = new VerifierAgent({ minCoverage: config.options.minCoverage });
            const testResult = await verifier.runTests();
            console.log('\n=== Verification Results ===');
            console.log(`Tests: ${testResult.passed}/${testResult.total} passed`);
            console.log(`Status: ${testResult.failed === 0 ? 'PASS' : 'FAIL'}`);
            break;
        }
        case 'run':
        default: {
            console.log('\n=== DebtEliminator Full Workflow ===');
            console.log('\n[1/5] Scanning...');
            const scanner = new ScannerAgent({ directory: config.path, verbose: config.options.verbose });
            const scanResult = await scanner.run();
            console.log(`Found ${scanResult.totalSmells} code smells in ${scanResult.totalFiles} files`);
            console.log('\n[2/5] Analyzing...');
            const analyzer = new Analyzer({ rulesDir: './src/core/rules' });
            const analysisResult = analyzer.analyze(config.path);
            console.log(`Score: ${analysisResult.score} (${analysisResult.grade}) - ${analysisResult.riskLevel} risk`);
            console.log('\n[3/5] Planning...');
            const planner = new PlannerAgent();
            const allSmells = scanResult.results.flatMap((r) => r.smells);
            const violationData = analysisResult.violations.map((v) => ({
                file: v.location || v.entity,
                severity: v.severity === 'error' ? 80 : v.severity === 'warning' ? 50 : 20,
            }));
            const plan = planner.createPlan(allSmells, violationData, {
                overall: analysisResult.score,
                smells: allSmells,
                violations: violationData.map((v) => ({ file: v.file, severity: v.severity })),
                grade: analysisResult.grade,
            });
            console.log(`Generated ${plan.steps.length} refactor steps (${plan.riskLevel} risk)`);
            console.log('\n[4/5] Executing...');
            const executor = new ExecutorAgent({ dryRun: config.options.dryRun ?? true });
            console.log(`[Executor] Dry run mode - no files modified`);
            console.log('\n[5/5] Verifying...');
            const verifier = new VerifierAgent({ minCoverage: config.options.minCoverage ?? 80 });
            const testResult = await verifier.runTests();
            console.log(`Tests: ${testResult.passed}/${testResult.total} passed`);
            console.log('\n=== Summary ===');
            console.log(`Smells: ${scanResult.totalSmells}`);
            console.log(`Score: ${analysisResult.score}/${analysisResult.grade}`);
            console.log(`Plan Steps: ${plan.steps.length}`);
            console.log(`Test Status: ${testResult.failed === 0 ? 'PASS' : 'FAIL'}`);
            console.log(`\nRun without --dry-run to execute refactoring`);
            break;
        }
    }
}
main().catch((err) => {
    console.error('[Error]', err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map