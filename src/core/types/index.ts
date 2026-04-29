// 核心类型定义

// 坏味道类型
export interface CodeSmell {
  file: string;
  line: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: 'duplicated-code' | 'deep-nesting' | 'large-file' | 'large-function' | 'no-test' | 'magic-number' | 'unused-import';
  description: string;
}

// 架构违约
export interface ArchitectureViolation {
  file: string;
  rule: string;
  severity: number;
  suggestion: string;
  type: string;
}

// 风险评分
export interface RiskScore {
  overall: number;
  smells: CodeSmell[];
  violations: Array<{ file: string; severity: number }>;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
}

// 重构步骤
export interface RefactorStep {
  id: string;
  filePath: string;
  action: 'extract' | 'inline' | 'rename' | 'move' | 'delete' | 'replace';
  description: string;
  riskLevel: 'low' | 'medium' | 'high';
}

// 重构方案
export interface RefactorPlan {
  steps: RefactorStep[];
  riskLevel: 'low' | 'medium' | 'high';
  rollbackPlan: string;
  estimatedTime: string;
  dependencies: Record<string, string[]>;
}

// 验证结果
export interface VerificationResult {
  status: 'pass' | 'fail' | 'needs-review';
  testResults: {
    passed: number;
    failed: number;
    total: number;
  };
  coverageDiff: {
    before: number;
    after: number;
    delta: number;
  };
  recommendations: string[];
}

// CLI 配置
export interface DebtEliminatorConfig {
  rulesDir: string;
  threshold: {
    maxFileLines: number;
    maxFunctionLines: number;
    maxNestingDepth: number;
    minCoverage: number;
  };
  excludePatterns: string[];
}

// 扫描结果
export interface ScanResult {
  file: string;
  smells: CodeSmell[];
  metrics: {
    lines: number;
    functions: number;
    cyclomaticComplexity: number;
  };
}

// 分析结果
export interface AnalysisResult {
  score: number;
  grade: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  violations: ArchitectureViolation[];
  summary: {
    total: number;
    errors: number;
    warnings: number;
    infos: number;
  };
  recommendations: string[];
}
