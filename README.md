# Debt Eliminator

技术债消除 Agent — 一个基于多 Agent 协作的代码库技术债分析与重构工具。

## 项目简介

Debt Eliminator 是一个智能化的技术债管理工具，通过多个专业 Agent 的协作，自动识别、量化优先级并消除代码库中的技术债。它利用 AST 静态分析和 LLM 智能推理，为开发者提供可执行的重构建议和验证报告。

### 核心特性

- **多 Agent 协作架构**：Scanner、Analyzer、Planner、Executor、Verifier 五个专业 Agent 协同工作
- **AST 精准分析**：基于 ast-grep 的静态代码分析，精确定位技术债代码模式
- **智能优先级排序**：根据影响范围、修复难度、业务价值多维度评估技术债优先级
- **自动化重构**：支持一键生成重构代码，并提供验证确保重构正确性
- **增量扫描**：支持增量扫描，快速定位新增技术债

## 架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLI 入口                                 │
│                    (node dist/cli.js)                           │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Scanner Agent                              │
│  · 文件系统扫描      · 增量检测        · 规则匹配               │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Analyzer Agent                             │
│  · AST 解析          · 模式识别        · 影响范围分析           │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Planner Agent                             │
│  · 重构策略生成      · 优先级排序      · 资源估算               │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Executor Agent                             │
│  · 代码重构生成      · 依赖分析        · 冲突检测               │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Verifier Agent                             │
│  · 语法验证          · 测试验证        · 回归检测               │
└─────────────────────────────────────────────────────────────────┘
```

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装

```bash
# 克隆项目
cd debt-eliminator

# 安装依赖
npm install

# 构建项目
npm run build
```

### 运行

```bash
# 扫描项目（默认扫描 src 目录）
npm start -- scan

# 扫描指定目录
npm start -- scan ./src ./tests

# 生成重构计划
npm start -- plan

# 执行重构
npm start -- refactor

# 完整流程（扫描+分析+重构）
npm start -- full
```

## 工作流程说明

### 1. Scanner Agent

扫描文件系统的代码文件，根据规则匹配初步识别可能存在技术债的代码片段。

```typescript
// 扫描配置示例 (rules/config.json)
{
  "patterns": [
    "long-method",
    "duplicate-code", 
    "magic-number",
    "circular-dependency"
  ],
  "exclude": ["node_modules", "dist", "*.test.ts"]
}
```

### 2. Analyzer Agent

对扫描结果进行深度分析，通过 AST 解析理解代码结构，评估技术债的影响范围和修复难度。

```bash
# 分析输出示例
[Analyzer] 发现 23 处技术债
  - 圈复杂度过高: 5 处
  - 重复代码: 8 处  
  - 命名不规范: 10 处
```

### 3. Planner Agent

根据分析结果生成重构计划，确定修复优先级和执行顺序。

```json
{
  "plan": [
    {
      "id": "DEBT-001",
      "type": "long-method",
      "file": "src/core/analyzer.ts",
      "line": 45,
      "priority": "high",
      "estimated_time": "2h"
    }
  ]
}
```

### 4. Executor Agent

执行重构操作，生成修改后的代码文件。

```bash
# 重构执行
[Executor] 开始重构 DEBT-001
[Executor] 重构完成，生成 dist/refactored/core/analyzer.ts
```

### 5. Verifier Agent

验证重构结果，确保代码语法正确、测试通过、无回归问题。

```bash
# 验证结果
[Verifier] TypeScript 编译检查: ✓ 通过
[Verifier] ESLint 检查: ✓ 通过
[Verifier] 单元测试: ✓ 32/32 通过
[Verifier] 重构验证: ✓ 通过
```

## 配置说明

### 项目配置 (.debt-eliminator.json)

在项目根目录创建配置文件：

```json
{
  "version": "1.0.0",
  "scanner": {
    "include": ["src/**/*.ts"],
    "exclude": ["**/*.d.ts", "**/*.test.ts"],
    "rules": ["default"]
  },
  "analyzer": {
    "complexity_threshold": 10,
    "lines_threshold": 100
  },
  "executor": {
    "auto_apply": false,
    "backup": true,
    "output_dir": "dist/refactored"
  },
  "verifier": {
    "run_tests": true,
    "run_lint": true,
    "type_check": true
  },
  "rules": {
    "custom": {
      "no-console": "warn",
      "max-depth": "error"
    }
  }
}
```

### 规则配置 (rules/*.json)

内置规则位于 `src/rules/` 目录，可自定义扩展。

```json
{
  "name": "long-method",
  "severity": "warning",
  "pattern": "function.body.statements.length",
  "threshold": 50,
  "message": "方法超过 50 行，建议拆分"
}
```

## 输出示例

### 技术债报告 (debt-report.json)

```json
{
  "timestamp": "2026-04-29T10:30:00Z",
  "summary": {
    "total": 23,
    "high_priority": 5,
    "medium_priority": 12,
    "low_priority": 6
  },
  "debts": [
    {
      "id": "DEBT-001",
      "type": "long-method",
      "severity": "high",
      "file": "src/core/analyzer.ts",
      "line": 45,
      "description": "analyzeCode() 方法包含 127 行代码",
      "estimated_fix_time": "2h"
    },
    {
      "id": "DEBT-002", 
      "type": "duplicate-code",
      "severity": "medium",
      "file": "src/agents/scanner.ts",
      "lines": "12-25, 78-91",
      "description": "两处几乎相同的文件扫描逻辑"
    }
  ]
}
```

### 重构差异预览

```
--- src/core/analyzer.ts
+++ dist/refactored/core/analyzer.ts
@@ -42,8 +42,10 @@
-async function analyzeCode(filePath: string) {
+async function analyzeCode(filePath: string): Promise<AnalysisResult> {
   // 原有 127 行代码
+  const result = await performAnalysis(filePath);
+  return result;
}

+async function performAnalysis(filePath: string): Promise<AnalysisResult> {
+  // 拆分后的分析逻辑
```

## 目录结构

```
debt-eliminator/
├── src/
│   ├── agents/          # Agent 实现
│   │   ├── scanner.ts   # 扫描 Agent
│   │   ├── analyzer.ts  # 分析 Agent
│   │   ├── planner.ts   # 规划 Agent
│   │   ├── executor.ts  # 执行 Agent
│   │   └── verifier.ts  # 验证 Agent
│   ├── cli/             # 命令行入口
│   ├── core/            # 核心逻辑
│   ├── rules/           # 技术债检测规则
│   └── types/            # TypeScript 类型定义
├── tests/               # 测试文件
├── package.json
├── tsconfig.json
└── README.md
```

## 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

### 代码规范

- 使用 TypeScript strict 模式
- 遵循 ESLint 规则
- 所有新功能需要添加测试
- 测试覆盖率需达到 80% 以上

### 运行测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm test -- --coverage

# 监听模式运行测试
npm test -- --watch
```

### 构建

```bash
# 构建项目
npm run build

# 监听模式构建
npm run build -- --watch

# 运行 lint 检查
npm run lint
```

## 许可证

MIT License
