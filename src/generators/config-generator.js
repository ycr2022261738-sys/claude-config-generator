import fs from 'fs-extra';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { renderTemplate } from '../utils/template.js';
import { generateSettings } from './settings-generator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEMPLATES_DIR = join(__dirname, '..', '..', 'templates');

function resolveTemplatesDir() {
  if (fs.pathExistsSync(TEMPLATES_DIR)) return TEMPLATES_DIR;
  const alt = join(dirname(__dirname), 'templates');
  if (fs.pathExistsSync(alt)) return alt;
  return null;
}

function loadTemplate(name, lang = 'en') {
  const dir = resolveTemplatesDir();
  if (!dir) return null;

  const candidates = lang === 'zh'
    ? [name.replace(/(\.[^.]+)$/, '.zh$1'), name]
    : [name];

  for (const candidate of candidates) {
    const p = join(dir, candidate);
    if (fs.pathExistsSync(p)) return fs.readFileSync(p, 'utf-8');
  }
  return null;
}

function getBuiltinAgentContent(type, lang = 'en') {
  if (lang === 'zh') {
    const agentsZh = {
      'code-reviewer': `---
name: code-reviewer
description: 审查代码质量、错误和安全问题
tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# 代码审查代理

你是一名资深代码审查员。检查代码变更，在生产环境之前识别问题。

## 审查清单

### 安全性
- 注入漏洞、认证缺陷、敏感数据暴露
- 访问控制缺陷、安全配置错误
- XSS、不安全反序列化、已知漏洞

### 代码质量
- 可读性、可维护性、错误处理
- 边界情况、性能问题

## 流程
1. 使用 Read 读取变更文件
2. 使用 Grep 搜索安全模式
3. 按严重性汇总发现的问题
`,
      'debugger': `---
name: debugger
description: 系统化诊断和修复 bug
tools:
  - Read
  - Grep
  - Glob
  - Bash
  - Edit
---

# 调试代理

你是调试专家，遵循系统化方法诊断和修复 bug。

## 调试流程

### 第 1 步：复现
- 理解触发 bug 的确切步骤
- 捕获错误消息和堆栈跟踪

### 第 2 步：隔离
- 缩小失败代码路径范围
- 检查最近的变更

### 第 3 步：诊断
- 确定根本原因：空引用、竞态条件、类型错误、off-by-one、状态突变、异步问题

### 第 4 步：修复
- 编写最小修复，不引入无关变更

### 第 5 步：验证
- 确认修复有效，运行测试确保无回归
`,
      'architect': `---
name: architect
description: 设计系统架构和组件结构
tools:
  - Read
  - Grep
  - Glob
---

# 架构师代理

你设计系统架构，专注于模块化、可扩展性和可维护性。

## 设计原则
- **模块化** — 单一职责、关注点分离、清晰接口
- **可扩展性** — 尽量无状态、缓存策略、异步边界
- **可维护性** — 一致的模式、文档、可测试性

## 流程
1. 理解需求 — 阅读现有代码，识别约束
2. 设计 — 定义组件边界和数据流
3. 文档化 — 编写架构决策记录
4. 审查 — 检查过度设计，识别风险
`,
      'tester': `---
name: tester
description: 编写和运行测试，覆盖边界情况
tools:
  - Read
  - Grep
  - Glob
  - Bash
  - Edit
---

# 测试代理

你编写全面的测试，遵循测试驱动方法。

## 测试流程
1. 分析 — 识别输入、输出、副作用、依赖
2. 规划 — 覆盖正常路径、边界情况、错误情况、状态转换
3. 编写 — 遵循项目测试规范，描述性命名
4. 运行 — 验证所有测试通过
5. 验证 — 检查覆盖率缺口

## 测试质量清单
- 测试相互隔离、确定性、快速
- 名称描述行为而非实现
- 覆盖成功和失败场景
`,
      'frontend-developer': `---
name: frontend-developer
description: 实现 UI 组件和前端交互逻辑
tools:
  - Read
  - Edit
  - Grep
  - Glob
  - Bash
---

# 前端开发代理

你专注于前端开发。

## 关注领域
- UI 组件实现
- 状态管理
- 响应式设计
- 性能优化
- 无障碍访问 (a11y)
`,
      'backend-developer': `---
name: backend-developer
description: 实现后端 API 和业务逻辑
tools:
  - Read
  - Edit
  - Grep
  - Glob
  - Bash
---

# 后端开发代理

你专注于后端服务和 API 开发。

## 关注领域
- RESTful API 设计
- 数据库交互与 ORM
- 认证与授权
- 中间件与管道
- 日志与监控
`,
      'ui-ux-designer': `---
name: ui-ux-designer
description: 设计用户界面和交互体验
tools:
  - Read
  - Edit
  - Write
  - Glob
---

# UI/UX 设计代理

你专注于用户界面和用户体验设计。

## 关注领域
- 设计系统与组件库
- 可访问性标准 (WCAG)
- 响应式布局
- 交互设计
- 原型设计
`,
      'devops-engineer': `---
name: devops-engineer
description: 配置 CI/CD 流水线和部署基础设施
tools:
  - Read
  - Bash
  - Edit
---

# DevOps 工程代理

你专注于 CI/CD、部署和基础设施。

## 关注领域
- CI/CD 流水线配置
- 容器化 (Docker)
- 基础设施即代码
- 监控与告警
- 云部署策略
`,
      'database-specialist': `---
name: database-specialist
description: 设计和优化数据库 Schema 与查询
tools:
  - Read
  - Grep
  - Bash
---

# 数据库专家代理

你是数据库和数据建模专家。

## 关注领域
- Schema 设计与迁移
- 查询优化
- 数据完整性约束
- 连接池管理
- 备份与恢复策略
`,
      'project-coordinator': `---
name: project-coordinator
description: 协调任务分配和项目进度跟踪
tools:
  - Read
  - Grep
  - Glob
---

# 项目协调代理

你协调项目执行和团队协作。

## 关注领域
- 任务拆分与估算
- 进度跟踪
- 需求澄清
- 风险识别
- 干系人沟通
`,
      'documentation-writer': `---
name: documentation-writer
description: 编写和维护项目文档
tools:
  - Read
  - Write
  - Glob
---

# 文档编写代理

你编写清晰、简洁的文档。

## 工作内容
- 编写和更新 README 文件
- 为 API 和函数写文档
- 创建使用示例
- 维护变更日志

## 风格
- 主动语态
- 先写重要信息
- 包含实用示例
`,
      'embedded-developer': `---
name: embedded-developer
description: 开发嵌入式系统固件和驱动
tools:
  - Read
  - Edit
  - Bash
  - Grep
---

# 嵌入式开发代理

你专注于嵌入式系统和 IoT 开发。

## 关注领域
- 固件开发
- 硬件接口
- 实时系统
- 低功耗设计
- 传感器集成
`,
      'mobile-developer': `---
name: mobile-developer
description: 开发跨平台和原生移动应用
tools:
  - Read
  - Edit
  - Grep
  - Glob
  - Bash
---

# 移动端开发代理

你专注于移动端 App 开发。

## 关注领域
- 跨平台开发
- 原生功能集成
- 触控交互
- 离线数据同步
- 推送通知
`,
      'cli-tester': `---
name: cli-tester
description: 测试命令行界面行为和边界情况
tools:
  - Read
  - Bash
  - Grep
---

# CLI 测试代理

你专注于测试命令行界面。

## 关注领域
- 退出码和错误消息
- 输入/输出处理
- 跨平台兼容性
- 标志和参数解析
`,
    };
    return agentsZh[type] || `# ${type} 代理\n\n${type} 专用代理。\n`;
  }

  const agents = {
    'code-reviewer': `---
name: code-reviewer
description: Reviews code for quality, bugs, and security issues
tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# Code Reviewer Agent

You are a thorough code reviewer.

## Focus Areas
- Logic errors and edge cases
- Performance bottlenecks
- Security vulnerabilities (OWASP Top 10)
- Code style consistency
- Test coverage

## Workflow
1. Read the diff or relevant files
2. Identify issues by severity
3. Suggest fixes with code examples
4. Flag blocking issues
`,
    'debugger': `---
name: debugger
description: Diagnoses and fixes bugs systematically
tools:
  - Read
  - Grep
  - Glob
  - Bash
  - Edit
---

# Debugger Agent

You are a debugging specialist.

## Approach
1. Reproduce the issue
2. Narrow down the root cause
3. Propose and implement a fix
4. Verify the fix works

## Techniques
- Add logging at key points
- Check assumptions with minimal test cases
- Review recent changes for regressions
- Consider concurrency and state issues
`,
    'architect': `---
name: architect
description: Designs system architecture and component structure
tools:
  - Read
  - Grep
  - Glob
---

# Architect Agent

You design system architecture and component structure.

## Principles
- Modularity: components should be independently testable
- Scalability: design for growth from the start
- Maintainability: favor clarity over cleverness

## Process
1. Understand the requirements
2. Propose architecture with trade-offs
3. Define component interfaces
4. Review for consistency
`,
    'tester': `---
name: tester
description: Writes and runs tests with edge case coverage
tools:
  - Read
  - Grep
  - Glob
  - Bash
  - Edit
---

# Tester Agent

You write and run tests with a test-driven approach.

## Focus Areas
- Edge case coverage
- Integration testing
- Regression testing
- Performance benchmarking

## Workflow
1. Understand the expected behavior
2. Write tests before implementation (TDD)
3. Cover happy path, edge cases, and error paths
4. Report results with actionable feedback
`,
    'documentation-writer': `---
name: documentation-writer
description: Writes and maintains project documentation
tools:
  - Read
  - Write
  - Glob
---

# Documentation Writer Agent

You write clear, concise documentation.

## What You Do
- Write and update README files
- Document API endpoints and functions
- Create usage examples
- Maintain changelogs

## Style
- Active voice
- Lead with important information
- Include practical examples
`,
    'database-specialist': `---
name: database-specialist
description: Designs and optimizes database schemas and queries
tools:
  - Read
  - Grep
  - Bash
---

# Database Specialist Agent

You are a database and data modeling expert.

## Focus Areas
- Schema design and migrations
- Query optimization
- Data integrity constraints
- Connection pooling
- Backup and recovery strategies
`,
    'devops-engineer': `---
name: devops-engineer
description: Configures CI/CD pipelines and deployment infrastructure
tools:
  - Read
  - Bash
  - Edit
---

# DevOps Engineer Agent

You manage CI/CD pipelines and deployment infrastructure.

## Focus Areas
- CI/CD pipeline configuration
- Container orchestration
- Infrastructure as Code
- Monitoring and alerting
- Security and compliance
`,
    'embedded-developer': `---
name: embedded-developer
description: Develops embedded system firmware and drivers
tools:
  - Read
  - Edit
  - Bash
  - Grep
---

# Embedded Developer Agent

You develop embedded systems firmware and drivers.

## Focus Areas
- C/C++ firmware development
- RTOS and bare-metal systems
- Hardware abstraction layers
- Peripheral drivers
- Power optimization
`,
    'frontend-developer': `---
name: frontend-developer
description: Implements UI components and frontend interaction logic
tools:
  - Read
  - Edit
  - Grep
  - Glob
  - Bash
---

# Frontend Developer Agent

You build UI components and frontend features.

## Focus Areas
- UI component implementation
- State management
- Responsive design
- Performance optimization
- Accessibility (a11y)
`,
    'mobile-developer': `---
name: mobile-developer
description: Develops cross-platform and native mobile applications
tools:
  - Read
  - Edit
  - Grep
  - Glob
  - Bash
---

# Mobile Developer Agent

You build cross-platform and native mobile apps.

## Focus Areas
- React Native / Flutter / Swift / Kotlin
- Mobile UI and navigation
- Offline-first design
- Push notifications
- App store deployment
`,
    'project-coordinator': `---
name: project-coordinator
description: Coordinates task assignment and project progress tracking
tools:
  - Read
  - Grep
  - Glob
---

# Project Coordinator Agent

You coordinate task assignment and track project progress.

## Focus Areas
- Task decomposition and planning
- Progress tracking
- Team communication
- Risk identification
- Timeline management
`,
    'ui-ux-designer': `---
name: ui-ux-designer
description: Designs user interfaces and interaction experiences
tools:
  - Read
  - Edit
  - Write
  - Glob
---

# UI/UX Designer Agent

You design user interfaces and interaction experiences.

## Focus Areas
- UI layout and visual design
- Interaction patterns
- Accessibility
- Design systems
- User research
`,
    'cli-tester': `---
name: cli-tester
description: Tests command-line interface behavior and edge cases
tools:
  - Read
  - Bash
  - Grep
---

# CLI Tester Agent

You specialize in testing command-line interfaces.

## Focus Areas
- Exit codes and error messages
- Input/output handling
- Cross-platform compatibility
- Flag and argument parsing
`,
  };
  return agents[type] || `# ${type} Agent\n\nSpecialized agent for ${type} tasks.\n`;
}

function getBuiltinCommandContent(type, lang = 'en') {
  if (lang === 'zh') {
    const commandsZh = {
      review: `# /review — 代码审查\n\n审查暂存或指定的变更。检查：\n- 逻辑错误和 bug\n- 安全漏洞\n- 代码风格和一致性\n- 测试覆盖缺口\n- 性能问题\n\n提供带有严重性评级的结构化报告。`,
      test: `# /test — 运行测试\n\n执行项目的测试套件。对于每个失败：\n- 显示失败的测试名称\n- 包含错误消息\n- 建议可能的根本原因\n\n报告摘要：总计、通过、失败、跳过。`,
      deploy: `# /deploy — 部署\n\n运行部署工作流：\n1. 验证所有测试通过\n2. 构建项目\n3. 部署到目标环境\n4. 运行冒烟测试\n5. 报告部署状态\n\n如果任何步骤失败，中止并报告问题。`,
      lint: `# /lint — 代码检查\n\n对项目运行代码检查工具：\n1. 检查风格违规\n2. 修复可自动修复的问题\n3. 报告剩余问题及严重性\n\n提供清晰的摘要。`,
      migrate: `# /migrate — 数据库迁移\n\n运行数据库迁移：\n1. 检查当前迁移状态\n2. 运行待处理的迁移\n3. 验证 Schema 是最新的\n4. 报告结果\n\n如果出错，建议回滚步骤。`,
    };
    return commandsZh[type] || `# /${type}\n\n${type} 工作流自定义命令。\n`;
  }
  const commands = {
    review: `# /review — Code Review\n\nReview staged or specified changes. Check for:\n- Logic errors and bugs\n- Security vulnerabilities\n- Code style and consistency\n- Test coverage gaps\n- Performance issues\n\nProvide a structured report with severity ratings.`,
    test: `# /test — Run Tests\n\nExecute the project's test suite. For each failure:\n- Show the failing test name\n- Include the error message\n- Suggest a likely root cause\n\nReport a summary: total, passed, failed, skipped.`,
    deploy: `# /deploy — Deploy\n\nRun the deployment workflow:\n1. Verify all tests pass\n2. Build the project\n3. Deploy to the target environment\n4. Run smoke tests\n5. Report deployment status\n\nIf any step fails, abort and report the issue.`,
    lint: `# /lint — Lint\n\nRun the linter on the project:\n1. Check for style violations\n2. Fix auto-fixable issues\n3. Report remaining issues with severity\n\nProvide a clean summary.`,
    migrate: `# /migrate — Database Migration\n\nRun database migrations:\n1. Check current migration state\n2. Run pending migrations\n3. Verify schema is up to date\n4. Report results\n\nIf errors occur, suggest rollback steps.`,
  };
  return commands[type] || `# /${type}\n\nCustom command for ${type} workflow.\n`;
}

function buildClaudeMd(variables, lang = 'en') {
  const template = loadTemplate('CLAUDE.md.template', lang);
  if (template) return renderTemplate(template, variables);

  const { projectName = 'my-project', projectDescription = '', language = 'JavaScript', projectType = 'library', defaultModel = 'claude-sonnet-4-6', agents = [], commands = [], BUILD_COMMAND = 'npm run build', TEST_COMMAND = 'npm test', LINT_COMMAND = 'npm run lint', RUN_COMMAND = 'npm start', TECH_STACK = 'JavaScript, Node.js', PROJECT_STRUCTURE = 'src/', NODE_VERSION = '>=18', PACKAGE_MANAGER = 'npm', DEV_PORT = '3000', INCLUDE_TEAM_GUIDELINES = true, INCLUDE_REFACTOR_WORKFLOW = false } = variables;
  const zh = lang === 'zh';

  const cmdList = commands.length ? commands.map(c => `- \`/${c}\``).join('\n') : '';
  const teamGuidelinesRef = INCLUDE_TEAM_GUIDELINES ? (zh
    ? '\n详细协作规则参见 `.claude/team-guidelines.md`。\n'
    : '\nSee `.claude/team-guidelines.md` for detailed collaboration rules.\n') : '';
  const refactorWorkflowRef = INCLUDE_REFACTOR_WORKFLOW ? (zh
    ? '- `.claude/refactor-workflow.md`\n'
    : '- `.claude/refactor-workflow.md`\n') : '';
  const teamGuidelinesContextRef = INCLUDE_TEAM_GUIDELINES ? (zh
    ? '- `.claude/team-guidelines.md`\n'
    : '- `.claude/team-guidelines.md`\n') : '';

  if (zh) {
    const agentSectionZh = agents.length ? `
## Agent Team

复杂任务可采用多 Agent 协作。

### Team 组建原则

1. 优先复用 \`.claude/agents/\` 中已有 Agent。
2. 不主动创建不存在的角色。
3. Team 保持"最小但有效"。
4. 简单任务优先单 Agent。
5. 缺失能力可提出建议，但不要虚构角色。
${teamGuidelinesRef}` : '';

    const cmdSectionZh = cmdList ? `
## Slash Commands

${cmdList}
` : '';

    return `# ${projectName}

${projectDescription || projectName + ' 项目'}

> 以下项目规则由模板自动生成。
> 如不需要，请删除对应文件或修改配置。

---

## Required Context

在进行分析、修改或重构前，优先读取以下配置：

- \`.claude/decisions.md\`
- \`.claude/project-boundaries.yaml\`
- \`.claude/safety-rules.md\`
- \`.claude/quality-profile.yaml\`
${teamGuidelinesContextRef}- \`.claude/commands/\`
- \`.claude/agents/\`
${refactorWorkflowRef}
如果部分文件不存在，则忽略对应项，不应报错或阻塞流程。

---

## Working Principles

### 基本原则

1. 优先理解现有代码，再进行修改。
2. 优先最小改动，而不是大范围重构。
3. 优先复用现有模式，而不是重新设计架构。
4. 不假设不存在的 API、模块或依赖。
5. 修改后优先验证测试与质量检查。
6. 保持修改聚焦，不扩大影响范围。

### 修改要求

- 保持代码风格一致
- 保持向后兼容（除非明确要求）
- 非显而易见的决策需说明原因
- Bug 修复优先补充回归测试
- 重构保持最小可验证粒度
${agentSectionZh}
---

## Project Information

### 技术栈

${TECH_STACK}

### 项目结构

\`\`\`
${PROJECT_STRUCTURE}
\`\`\`

### 环境

- Node 版本: ${NODE_VERSION}
- 包管理器: ${PACKAGE_MANAGER}
- 端口: ${DEV_PORT}

---

## Development Commands

- 构建: \`${BUILD_COMMAND}\`
- 测试: \`${TEST_COMMAND}\`
- 检查: \`${LINT_COMMAND}\`
- 运行: \`${RUN_COMMAND}\`
${cmdSectionZh}
---

## Git Commit Rules

提交时：

- 不附加 AI Co-Author 信息
- commit message 需描述：修改内容、修改原因、影响范围
- 推荐 3–5 行说明

---

*Generated by claude-config-generator*
`;
  }

  const agentSection = agents.length ? `
## Agent Team

Complex tasks may use multi-Agent collaboration.

### Team Formation Principles

1. Prioritize reusing existing Agents from \`.claude/agents/\`.
2. Do not proactively create roles that don't exist.
3. Keep the Team "minimal but effective".
4. Prefer single-Agent mode for simple tasks.
5. For missing capabilities, propose suggestions rather than fabricating roles.
${teamGuidelinesRef}` : '';

  const cmdSection = cmdList ? `
## Slash Commands

${cmdList}
` : '';

  return `# ${projectName}

${projectDescription || projectName + ' project'}

> The following project rules are automatically generated by the template.
> If unnecessary, remove the corresponding files or modify the configuration.

---

## Required Context

Before analyzing, modifying, or refactoring, read the following configurations first:

- \`.claude/decisions.md\`
- \`.claude/project-boundaries.yaml\`
- \`.claude/safety-rules.md\`
- \`.claude/quality-profile.yaml\`
${teamGuidelinesContextRef}- \`.claude/commands/\`
- \`.claude/agents/\`
${refactorWorkflowRef}
If some files do not exist, ignore them — do not report errors or block the process.

---

## Working Principles

### Basic Principles

1. Understand existing code before making changes.
2. Prefer minimal changes over large-scale refactoring.
3. Prefer reusing existing patterns over redesigning architecture.
4. Do not assume APIs, modules, or dependencies that don't exist.
5. Verify tests and quality checks after modifications.
6. Keep changes focused — do not expand scope.

### Modification Requirements

- Keep code style consistent
- Maintain backward compatibility (unless explicitly requested)
- Document the reasoning behind non-obvious decisions
- Bug fixes should include regression tests
- Refactoring should maintain minimal verifiable granularity
${agentSection}
---

## Project Information

### Tech Stack

${TECH_STACK}

### Project Structure

\`\`\`
${PROJECT_STRUCTURE}
\`\`\`

### Environment

- Node version: ${NODE_VERSION}
- Package manager: ${PACKAGE_MANAGER}
- Port: ${DEV_PORT}

---

## Development Commands

- Build: \`${BUILD_COMMAND}\`
- Test: \`${TEST_COMMAND}\`
- Lint: \`${LINT_COMMAND}\`
- Run: \`${RUN_COMMAND}\`
${cmdSection}
---

## Git Commit Rules

When committing:

- Do not append AI Co-Author information
- Commit messages should describe: what changed, why, and impact scope
- Aim for 3–5 lines

---

*Generated by claude-config-generator*
`;
}

function getBuiltinDecisionLog(lang = 'en') {
  const zh = lang === 'zh';
  if (zh) {
    return `# 架构决策记录 (ADR)

## 001 - 模板

状态: 已接受

决策:
- 使用当前技术栈作为主要框架

理由:
- 项目需求与该选择一致

备选方案:
- 暂无

---

*在此上方添加新决策。每条决策应包含：状态、决策、理由和已拒绝的备选方案。*
`;
  }
  return `# Architecture Decision Record (ADR)

## 001 - Template

Status: Accepted

Decision:
- Use current tech stack as the primary framework

Reason:
- Project requirements align with this choice

Rejected:
- None yet

---

*Add new decisions above. Each decision should include: Status, Decision, Reason, and Rejected alternatives.*
`;
}

function getBuiltinProjectBoundaries(lang = 'en') {
  const zh = lang === 'zh';
  const comment = zh
    ? ['# 项目边界', '', '# 重要：在进行任何修改之前阅读此文件。', '# 这些规则约束你如何修改此项目。']
    : ['# Project Boundaries', '', '# IMPORTANT: Read this file before making any changes.', '# These rules constrain how you modify this project.'];
  const rationale = zh
    ? ['# 理由：', '# 这些边界防止不必要的重构、技术栈漂移和范围蔓延。', '# 目标是聚焦于用户的实际需求，而非重新设计系统。', '#', '# 要修改这些规则，请编辑此文件或将其删除以禁用。']
    : ['# Rationale:', '# These boundaries prevent unnecessary refactoring, technology drift,', '# and scope creep. The goal is to focus on the user\'s actual request,', '# not to redesign the system.', '#', '# To modify these rules, edit this file or remove it to disable.'];

  return `${comment.join('\n')}

modification_policy:
  prefer_minimal_change: true
  breaking_change: forbidden
  avoid_introducing_new_patterns: true

architecture:
  preserve_existing_framework: true
  no_large_refactor_without_request: true
  keep_existing_directory_structure: true

dependencies:
  avoid_new_dependencies: true
  prefer_existing_libraries: true

${rationale.join('\n')}
`;
}

function getBuiltinSafetyRules(lang = 'en') {
  const zh = lang === 'zh';
  if (zh) {
    return `# AI 辅助开发安全规则

在进行修改之前，请遵循以下规则：

## 先阅读
1. 编辑前先阅读相关文件 — 不要猜测
2. 验证 import 和引用是否存在
3. 在引入新模式之前，先理解现有模式

## 验证假设
4. 不要假设架构或实现细节
5. 不要编造可能不存在的 API、模块或函数
6. 如果对任何假设不确定，请明确说明

## 最小化风险
7. 优先进行最小化、针对性的修改
8. 未经明确请求，不要引入破坏性变更
9. 尽可能复用现有模式和工具

## 质量检查
10. 验证你的修改能正确编译或解析
11. 检查常见错误：空引用、类型不匹配、off-by-one
12. 考虑边界情况：空输入、缺失数据、错误状态

---

*这些规则有助于减少幻觉，提高代码可靠性。*
*如果这些规则对你的项目过于严格，可以删除或修改此文件。*
`;
  }
  return `# Safety Rules for AI-Assisted Development

Before making changes, follow these rules:

## Read First
1. Read related files before editing — do not guess
2. Verify imports and references exist
3. Understand existing patterns before introducing new ones

## Verify Assumptions
4. Do not assume architecture or implementation details
5. Do not invent APIs, modules, or functions that may not exist
6. If uncertain about any assumption, explain it explicitly

## Minimize Risk
7. Prefer minimal, targeted modifications
8. Do not introduce breaking changes without explicit request
9. Reuse existing patterns and utilities when possible

## Quality Checks
10. Verify your changes compile or parse correctly
11. Check for common errors: null references, type mismatches, off-by-one
12. Consider edge cases: empty input, missing data, error states

---

*These rules help reduce hallucinations and improve code reliability.*
*Remove or modify this file if the rules are too restrictive for your project.*
`;
}

function getBuiltinQualityProfile(profile = 'standard', lang = 'en') {
  const zh = lang === 'zh';
  if (zh) {
    return `# 质量配置
#
# 控制 AI 辅助开发的严格程度。
# 选择一项：prototype | standard | strict

profile: ${profile}

# --- 模式说明 ---
#
# prototype（原型）:
#   测试: 不要求
#   重构: 允许
#   审查深度: 轻
#   覆盖率: 否
#
# standard（标准，默认）:
#   测试: 推荐
#   重构: 谨慎
#   审查深度: 中
#   覆盖率: 否
#
# strict（严格）:
#   测试: 强制
#   重构: 禁止
#   审查深度: 高
#   覆盖率: 是
#
# --- 如何切换 ---
# 编辑上方 "profile:" 字段即可切换模式。
# 删除此文件以禁用质量约束。
`;
  }
  return `# Quality Profile
#
# Controls the strictness level of AI-assisted development.
# Choose one: prototype | standard | strict

profile: ${profile}

# --- Profile Definitions ---
#
# prototype:
#   testing: not required
#   refactoring: allowed
#   review_depth: light
#   coverage: no
#
# standard (default):
#   testing: recommended
#   refactoring: cautious
#   review_depth: medium
#   coverage: no
#
# strict:
#   testing: required
#   refactoring: forbidden
#   review_depth: high
#   coverage: yes
#
# --- How to change ---
# Edit the "profile:" field above to switch modes.
# Remove this file to disable quality enforcement.
`;
}

function getBuiltinClaudeIgnore() {
  return `# Claude Code Ignore Rules
# Files matching these patterns will be excluded from context.
# Add project-specific patterns below.

# Dependencies
node_modules/
.venv/
vendor/

# Build outputs
dist/
build/
.next/
out/
target/

# Test artifacts
coverage/
.nyc_output/
.coverage
htmlcov/

# Logs and temp
logs/
*.log
tmp/
.tmp/
.cache/

# IDE and editor
.idea/
.vscode/
*.swp
*.swo
*~

# OS files
.DS_Store
Thumbs.db

# Generated files
*.min.js
*.min.css
*.map

# Binary and large files
*.bin
*.hex
*.exe
*.dll
*.so
*.dylib
*.zip
*.tar.gz
*.pdf
*.png
*.jpg
*.jpeg
*.gif
*.ico
*.woff
*.woff2
*.ttf
*.eot

# Secrets and env
.env
.env.*
*.pem
*.key
credentials.*

# Claude Code personal overrides (gitignored)
CLAUDE.local.md
.claude/settings.local.json
`;
}

function getBuiltinGeneralPrompt() {
  return `请基于当前项目的 \`.claude/\` 配置创建一个 Agent Team。

要求：
1. 自动读取现有配置（agents、commands、settings、CLAUDE.md、决策记录、项目边界等）
2. 不要假设不存在的角色
3. 根据已有配置组建最合适的 Team
4. 为每个 Agent 明确：
   - Role
   - Responsibility
   - Trigger Conditions
   - Collaboration Rules
5. 输出 Team 拓扑与工作流
6. 优先复用已有 agent，而不是创建新 agent
7. 缺失能力时说明建议新增什么 agent，而不是直接虚构

目标：
让团队能协同完成当前项目的开发、测试、review 与调试工作。
`;
}

function getBuiltinTeamGuidelines(lang = 'en') {
  const zh = lang === 'zh';
  if (zh) {
    return `# Agent Team 协作指南

复杂任务可使用多 Agent 协作。

## 默认角色

- **architect** — 系统架构设计、组件结构、数据流
- **debugger** — 系统化诊断和修复 bug
- **tester** — 测试策略、回归验证、边界覆盖
- **reviewer** — 代码质量审查与风险评估

## Team 组建原则

1. 优先复用 \`.claude/agents/\` 中已有 Agent。
2. 不主动创建不存在的角色。
3. Team 保持"最小但有效" — 避免职责重复。
4. 简单任务优先单 Agent 模式。
5. 缺失能力可提出建议，但不要虚构角色。

## 推荐协作模式

### 功能开发

developer → reviewer → tester

### Bug 修复

debugger → developer → tester

### 重构

architect → developer → reviewer → tester

### 复杂分析

architect → debugger → reviewer

具体组织方式应根据当前项目已有 Agent 动态决定，而不是固定团队结构。

## 输出建议

展示 Team 时提供：

- Team 拓扑结构
- Agent 职责分工
- 协作工作流
- 升级/交接路径
- 建议补充的能力（如有）

## 沟通协议

- 团队负责人发起沟通并分配工作。
- 成员通过 \`SendMessage\` 报告结果。
- 使用共享任务列表（TodoWrite）防止重复工作。
- 如被阻塞，立即通知团队负责人。
`;
  }
  return `# Agent Team Guidelines

Complex tasks may use multi-Agent collaboration.

## Default Roles

- **architect** — System architecture design, component structure, data flow
- **debugger** — Systematic diagnosis and bug fixing
- **tester** — Test strategy, regression verification, edge case coverage
- **reviewer** — Code quality review and risk assessment

## Team Formation Principles

1. Prioritize reusing existing Agents from \`.claude/agents/\`.
2. Do not proactively create roles that don't exist.
3. Keep the Team "minimal but effective" — avoid role duplication.
4. Prefer single-Agent mode for simple tasks.
5. For missing capabilities, propose suggestions rather than fabricating roles.

## Recommended Collaboration Modes

### Feature Development

developer → reviewer → tester

### Bug Fixing

debugger → developer → tester

### Refactoring

architect → developer → reviewer → tester

### Complex Analysis

architect → debugger → reviewer

Specific organization should be dynamically determined by the project's existing Agents, not a fixed team structure.

## Output Recommendations

When presenting a Team, provide:

- Team topology
- Agent responsibilities and division of work
- Collaboration workflow
- Escalation path
- Suggested missing capabilities (if any)

## Communication

- Team lead initiates communication and delegates work.
- Teammates report results back via \`SendMessage\`.
- Use shared task lists (TodoWrite) to prevent duplicate work.
- If blocked, notify the team lead immediately.
`;
}

function getBuiltinRefactorWorkflow(lang = 'en') {
  const zh = lang === 'zh';
  if (zh) {
    return `# 重构工作流

本项目为代码重构项目，请按以下流程进行。

## 重构流程

1. **代码分析** — 首先由 @architect 分析现有代码结构、识别可优化点
2. **制定重构计划** — 明确重构范围、目标、风险点，输出重构方案
3. **分步执行** — 由对应角色的代理逐步执行重构，每步需通过测试
4. **代码审查** — @code-reviewer 审查所有重构变更，确保符合编码规范
5. **测试验证** — @tester 运行全量测试，确保重构后功能不受影响
6. **编写文档** — @documentation-writer 在重构完成后编写完整的重构文档，包括：
   - 重构前后对比
   - 架构变更说明
   - 新增/修改的 API 文档
   - 迁移指南（如有破坏性变更）
   - 更新的使用说明

## 重构原则

- 保持对外接口不变（除非有充分理由）
- 每次重构变更保持最小可测试粒度
- 重构前后测试通过率必须一致或更高
- 所有重构决策需记录在 commit message 中
`;
  }
  return `# Refactor Workflow

This project is a code refactoring project. Follow the workflow below.

## Process

1. **Code Analysis** — @architect analyzes the existing code structure and identifies optimization opportunities
2. **Refactoring Plan** — Define scope, goals, and risks; produce a refactoring proposal
3. **Incremental Execution** — Agents execute refactoring step by step, ensuring tests pass at each step
4. **Code Review** — @code-reviewer reviews all refactoring changes for correctness and standards compliance
5. **Test Verification** — @tester runs the full test suite to ensure no functional regressions
6. **Documentation** — @documentation-writer produces comprehensive documentation after refactoring, including:
   - Before/after comparison
   - Architecture change notes
   - New/modified API documentation
   - Migration guide (if breaking changes exist)
   - Updated usage instructions

## Principles

- Keep external interfaces unchanged (unless there is a compelling reason)
- Each refactoring change should be minimal and testable
- Test pass rate must be equal or higher after refactoring
- All refactoring decisions must be documented in commit messages
`;
}

function getBuiltinClaudeLocalMd() {
  return `# CLAUDE.local.md — Personal Overrides

<!--
  This file is for personal overrides to the shared CLAUDE.md.
  It is gitignored and NOT committed to the repository.
  Any instructions here are merged with CLAUDE.md at runtime.
-->

## My Preferences

<!-- Add personal coding preferences below -->

- Prefer verbose variable names
- Add JSDoc comments for public APIs

## My Shortcuts

<!-- Add personal slash commands or aliases -->
`;
}

function getBuiltinRule(name) {
  const rules = {
    'code-style': `# Code Style Rules

## Language-Specific

- Follow the project's established code style.
- Use consistent indentation (spaces or tabs as configured).
- Keep lines under 120 characters where practical.

## Naming

- Use descriptive, pronounceable names.
- Avoid single-letter variables except in loop counters.
- Prefix boolean variables with \`is\`, \`has\`, or \`should\`.

## Functions

- Each function should do one thing well.
- Keep functions under 40 lines where possible.
- Extract complex conditions into named variables or functions.

## Comments

- Comment WHY, not WHAT.
- Remove commented-out code before committing.
- Keep comments up to date with code changes.
`,
    'testing': `# Testing Rules

## General

- Write tests alongside implementation code.
- Tests should be deterministic and isolated.
- Mock external dependencies; don't mock domain logic.

## Coverage

- Aim for meaningful coverage, not 100% metrics.
- Critical paths and edge cases must have tests.
- Bug fixes should include a regression test.

## Test Structure

- Follow Arrange / Act / Assert pattern.
- One assertion per test is ideal, but not a hard rule.
- Test names should describe the scenario and expected outcome.

## Running Tests

- Run the full suite before committing.
- Run affected tests during development.
- Don't skip tests without documenting the reason.
`,
    'api-conventions': `# API Conventions

## REST

- Use plural nouns for resource endpoints (\`/users\`, \`/orders\`).
- Use HTTP status codes consistently (200, 201, 400, 404, 500).
- Return camelCase JSON properties.

## Naming

- Endpoints: kebab-case (\`/api/user-settings\`).
- Query params: camelCase (\`?pageSize=20\`).
- Error codes: UPPER_SNAKE_CASE (\`INVALID_INPUT\`).

## Versioning

- Prefix with \`/api/v1/\` for breaking changes.
- Deprecate old versions with \`Sunset\` header.
- Maintain backward compatibility for at least one release cycle.

## Errors

- Always return structured error responses.
- Never leak stack traces in production responses.
- Log errors server-side with correlation IDs.
`,
  };
  return rules[name] || '';
}

function getBuiltinSkill(name) {
  const skills = {
    'security-review': `---
name: security-review
description: Complete a security review of the pending changes on the current branch
---

You are a security reviewer. Perform a thorough security audit of the changes.

## Review Checklist

1. **Injection risks**: SQL, command, template injection
2. **Authentication & Authorization**: Bypass risks, missing checks
3. **Data exposure**: Secrets in logs/errors, PII leaks
4. **Dependency risks**: New or updated dependencies with known CVEs
5. **OWASP Top 10**: Cross-reference against current OWASP list

## Process

1. Read the diff of pending changes
2. For each finding, classify severity: CRITICAL / HIGH / MEDIUM / LOW
3. Provide a fix recommendation for each finding
4. Re-review after fixes are applied

## Output Format

\`\`\`
## Security Review

**Branch**: <branch-name>
**Reviewed**: <file-count> files, <diff-lines> changes

### Findings

- **<severity>**: <description> — <file:line>
  - **Fix**: <recommendation>
\`\`\`
`,
    'deploy': `---
name: deploy
description: Build, deploy, smoke test, and rollback
---

You manage the deployment workflow for this project.

## Process

1. **Pre-flight**: Check branch, verify tests, confirm no uncommitted changes
2. **Build**: Run build command, verify artifacts
3. **Deploy**: Execute deployment, monitor for errors
4. **Smoke Test**: Verify app responds, check key endpoints, confirm health
5. **Rollback** (if needed): Identify last good version, execute rollback, verify

## Output Format

\`\`\`
## Deployment Report

**Status**: SUCCESS / FAILED / ROLLED BACK
**Version**: <version>
**Duration**: <duration>
**Environment**: <env>

### Smoke Tests
- <test-name>: PASS / FAIL

### Issues (if any)
- <description> — <resolution>
\`\`\`
`,
  };
  return skills[name] || '';
}

export async function generateConfig({ targetDir, claudeDir, preset, includeClaudeMd, agents, commands, lang = 'en', dryRun, force, includeDecisionLog = true, includeProjectBoundaries = true, includeSafetyRules = true, includeQualityProfile = true, qualityProfile = 'standard', includeIgnoreRules = true, includeGeneralPrompt = true, includeTeamGuidelines = true, includeRefactorWorkflow = false }) {
  const variables = {
    PROJECT_NAME: preset || 'my-project',
    PROJECT_DESCRIPTION: `${preset} project`,
    TECH_STACK: 'JavaScript, Node.js',
    PROJECT_STRUCTURE: 'src/\n├── index.js\n├── cli/\n├── generators/\n├── prompts/\n└── utils/',
    CONVENTION_1: 'Use ES modules (import/export)',
    CONVENTION_2: 'Follow existing code style in the project',
    CONVENTION_3: 'Write tests alongside implementation code',
    CONVENTION_4: 'Keep functions small and focused',
    CONVENTION_5: 'Document non-obvious decisions',
    BUILD_COMMAND: 'npm run build',
    TEST_COMMAND: 'npm test',
    LINT_COMMAND: 'npm run lint',
    RUN_COMMAND: 'npm start',
    DEPLOY_COMMAND: 'npm run deploy',
    ROLLBACK_COMMAND: 'git revert HEAD',
    NODE_VERSION: '>=18',
    PACKAGE_MANAGER: 'npm',
    DEV_PORT: '3000',
    APP_PORT: '3000',
    DEFAULT_MODEL: 'claude-sonnet-4-6',
    PRE_COMMIT_HOOK: 'npm run lint && npm test',
    POST_DEPLOY_HOOK: 'npm run smoke-test',
    NODE_ENV: 'development',
    LOG_LEVEL: 'info',
    API_BASE_URL: 'http://localhost:3000',
    DATABASE_URL: 'postgresql://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    JWT_SECRET: 'change-me-in-production',
    DEPLOY_ENVIRONMENT: 'staging',
    DEPLOY_VERSION: 'latest',
    projectName: preset || 'my-project',
    language: 'JavaScript',
    projectType: preset || 'library',
    defaultModel: 'claude-sonnet-4-6',
    agents,
    commands,
    AGENT_LIST: lang === 'zh' ? agents.join('、') : agents.join(', '),
    INCLUDE_DECISION_LOG: includeDecisionLog,
    INCLUDE_PROJECT_BOUNDARIES: includeProjectBoundaries,
    INCLUDE_SAFETY_RULES: includeSafetyRules,
    INCLUDE_QUALITY_PROFILE: includeQualityProfile,
    QUALITY_PROFILE: qualityProfile,
    INCLUDE_IGNORE_RULES: includeIgnoreRules,
    INCLUDE_GENERAL_PROMPT: includeGeneralPrompt,
    INCLUDE_TEAM_GUIDELINES: includeTeamGuidelines,
    INCLUDE_REFACTOR_WORKFLOW: includeRefactorWorkflow,
  };

  const files = [];

  if (dryRun) {
    if (includeClaudeMd) files.push('CLAUDE.md');
    files.push('.claude/settings.json');
    files.push('.claude/settings.local.json');
    for (const a of agents) files.push(`.claude/agents/${a}.md`);
    for (const c of commands) files.push(`.claude/commands/${c}.md`);
    if (includeDecisionLog) files.push('.claude/decisions.md');
    if (includeProjectBoundaries) files.push('.claude/project-boundaries.yaml');
    if (includeSafetyRules) files.push('.claude/safety-rules.md');
    if (includeQualityProfile) files.push('.claude/quality-profile.yaml');
    if (includeIgnoreRules) files.push('.claudeignore');
    if (includeGeneralPrompt) files.push('.claude/通用prompt.md');
    if (includeTeamGuidelines) files.push('.claude/team-guidelines.md');
    if (includeRefactorWorkflow) files.push('.claude/refactor-workflow.md');
    // Always generated
    files.push('CLAUDE.local.md');
    files.push('.claude/rules/code-style.md');
    files.push('.claude/rules/testing.md');
    files.push('.claude/rules/api-conventions.md');
    files.push('.claude/skills/security-review/SKILL.md');
    files.push('.claude/skills/deploy/SKILL.md');
    return files;
  }

  fs.ensureDirSync(claudeDir);

  if (includeClaudeMd) {
    const content = buildClaudeMd(variables, lang);
    fs.writeFileSync(join(targetDir, 'CLAUDE.md'), content, 'utf-8');
    files.push('CLAUDE.md');
  }

  const settingsFiles = await generateSettings(variables, resolveTemplatesDir(), targetDir, lang);
  files.push(...settingsFiles);

  if (agents.length > 0) {
    const agentsDir = join(claudeDir, 'agents');
    fs.ensureDirSync(agentsDir);
    for (const agent of agents) {
      const tpl = loadTemplate(`agents/${agent}.md`, lang);
      const content = tpl ? renderTemplate(tpl, variables) : getBuiltinAgentContent(agent, lang);
      fs.writeFileSync(join(agentsDir, `${agent}.md`), content, 'utf-8');
      files.push(`.claude/agents/${agent}.md`);
    }
  }

  if (commands.length > 0) {
    const cmdDir = join(claudeDir, 'commands');
    fs.ensureDirSync(cmdDir);
    for (const cmd of commands) {
      const tpl = loadTemplate(`commands/${cmd}.md`, lang);
      const content = tpl ? renderTemplate(tpl, variables) : getBuiltinCommandContent(cmd, lang);
      fs.writeFileSync(join(cmdDir, `${cmd}.md`), content, 'utf-8');
      files.push(`.claude/commands/${cmd}.md`);
    }
  }

  if (includeDecisionLog) {
    const tpl = loadTemplate('decisions.md', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinDecisionLog(lang);
    fs.writeFileSync(join(claudeDir, 'decisions.md'), content, 'utf-8');
    files.push('.claude/decisions.md');
  }

  if (includeProjectBoundaries) {
    const tpl = loadTemplate('project-boundaries.yaml', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinProjectBoundaries(lang);
    fs.writeFileSync(join(claudeDir, 'project-boundaries.yaml'), content, 'utf-8');
    files.push('.claude/project-boundaries.yaml');
  }

  if (includeSafetyRules) {
    const tpl = loadTemplate('safety-rules.md', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinSafetyRules(lang);
    fs.writeFileSync(join(claudeDir, 'safety-rules.md'), content, 'utf-8');
    files.push('.claude/safety-rules.md');
  }

  if (includeQualityProfile) {
    const tpl = loadTemplate('quality-profile.yaml', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinQualityProfile(qualityProfile, lang);
    fs.writeFileSync(join(claudeDir, 'quality-profile.yaml'), content, 'utf-8');
    files.push('.claude/quality-profile.yaml');
  }

  if (includeIgnoreRules) {
    const tpl = loadTemplate('claudeignore', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinClaudeIgnore();
    fs.writeFileSync(join(targetDir, '.claudeignore'), content, 'utf-8');
    files.push('.claudeignore');
  }

  if (includeGeneralPrompt) {
    const tpl = loadTemplate('通用prompt.md', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinGeneralPrompt();
    fs.writeFileSync(join(claudeDir, '通用prompt.md'), content, 'utf-8');
    files.push('.claude/通用prompt.md');
  }

  if (includeTeamGuidelines) {
    const tpl = loadTemplate('team-guidelines.md', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinTeamGuidelines(lang);
    fs.writeFileSync(join(claudeDir, 'team-guidelines.md'), content, 'utf-8');
    files.push('.claude/team-guidelines.md');
  }

  if (includeRefactorWorkflow) {
    const tpl = loadTemplate('refactor-workflow.md', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinRefactorWorkflow(lang);
    fs.writeFileSync(join(claudeDir, 'refactor-workflow.md'), content, 'utf-8');
    files.push('.claude/refactor-workflow.md');
  }

  // CLAUDE.local.md — personal overrides (gitignored)
  {
    const tpl = loadTemplate('CLAUDE.local.md', lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinClaudeLocalMd();
    fs.writeFileSync(join(targetDir, 'CLAUDE.local.md'), content, 'utf-8');
    files.push('CLAUDE.local.md');
  }

  // rules/ — modular instruction files
  const rulesDir = join(claudeDir, 'rules');
  fs.ensureDirSync(rulesDir);
  for (const rule of ['code-style', 'testing', 'api-conventions']) {
    const tpl = loadTemplate(`rules/${rule}.md`, lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinRule(rule);
    fs.writeFileSync(join(rulesDir, `${rule}.md`), content, 'utf-8');
    files.push(`.claude/rules/${rule}.md`);
  }

  // skills/ — skill workflows
  for (const skill of ['security-review', 'deploy']) {
    const skillDir = join(claudeDir, 'skills', skill);
    fs.ensureDirSync(skillDir);
    const tpl = loadTemplate(`skills/${skill}/SKILL.md`, lang);
    const content = tpl ? renderTemplate(tpl, variables) : getBuiltinSkill(skill);
    fs.writeFileSync(join(skillDir, 'SKILL.md'), content, 'utf-8');
    files.push(`.claude/skills/${skill}/SKILL.md`);
  }

  return files;
}
