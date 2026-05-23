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

  const { projectName = 'my-project', language = 'JavaScript', projectType = 'library', defaultModel = 'claude-sonnet-4-6', agents = [], commands = [] } = variables;
  const zh = lang === 'zh';

  if (zh) {
    const agentSectionZh = agents.length ? `
## Agent Teams 使用指南

本项目使用 Claude Code Agent Teams。可用的子代理：

${agents.map(a => `- **@${a}** — .claude/agents/${a}.md`).join('\n')}

### 使用 Agent Teams
- 在聊天中输入 \`@agent-name\` 委派给专门的代理
- 代理在隔离的上下文中运行，拥有特定领域的指令
- 链式调用代理: \`@code-reviewer 审查，然后 @debugger 修复问题\`
- 在 \`.claude/agents/\` 目录中创建新代理

### 最佳实践
- 每次调用只分配一个任务
- 合并前审查代理输出
- 保持代理定义聚焦和最新

### Agent Team 协作规则

在需要进行开发、调试、测试、审查或复杂任务拆解时，应基于当前项目的 \`.claude/\` 配置自动组织 Agent Team，并优先复用已有能力。

#### 配置读取要求

在组建 Team 前，优先读取并理解以下配置：

- \`.claude/agents/\`
- \`.claude/commands/\`
- \`.claude/settings*\`
- \`CLAUDE.md\`
- \`.claude/decisions.md\`
- \`.claude/project-boundaries.yaml\`
- \`.claude/safety-rules.md\`
- \`.claude/quality-profile.yaml\`

如果部分文件不存在，则忽略对应项，不应报错或阻塞流程。

#### Team 组建原则

1. 优先复用已存在的 Agent，不主动创建新的角色。
2. 不假设项目中不存在的能力或职责。
3. Team 保持"最小但有效"，避免职责重复或过度复杂。
4. 遵守项目边界、已有技术决策与安全规则。
5. 对于缺失能力，应提出新增建议，而不是直接虚构 Agent。
6. 根据任务复杂度动态组织协作，简单任务不强制使用多 Agent。

#### Agent 定义要求

对于参与协作的每个 Agent，应明确：

- **角色（Role）**：负责的专业领域
- **职责（Responsibility）**：具体执行内容
- **触发条件（Trigger Conditions）**：何时参与
- **协作规则（Collaboration Rules）**：与其他 Agent 的配合方式

#### Team 输出要求

在需要展示 Team 时，应尽量提供：

- Team 拓扑结构
- Agent 职责分工
- 协作工作流
- 升级/交接路径（Escalation Path）
- 当前项目建议补充的能力（如有）

#### 协作模式建议

默认遵循以下工作方式：

1. **开发 Agent** 负责实现功能与修改代码。
2. **调试 Agent** 负责问题定位、异常分析与日志排查。
3. **测试 Agent** 负责测试策略、回归验证与边界检查。
4. **Review Agent** 负责最终质量审查与风险提示。

具体组织方式应基于当前项目已有配置动态决定，而不是固定团队结构。

#### 基本原则

- 优先复用已有配置，而不是重新发明角色。
- 优先最小改动，而不是大范围重构。
- 优先遵守项目约束，而不是自行推翻已有决策。
- 优先协作补充能力，而不是单个 Agent 包办所有任务。

#### 注意

除非任务复杂度较高，否则优先以单 Agent 模式完成任务，仅在需要专业分工时启用多 Agent 协作。
` : '';

    const cmdSectionZh = commands.length ? `
## Slash Commands
${commands.map(c => `- \`/${c}\` — ${c} 工作流`).join('\n')}
` : '';

    return `# ${projectName}

## 概览
- **语言**: ${language}
- **类型**: ${projectType}
- **默认模型**: ${defaultModel}

## 编码规范
- 遵循现有代码风格
- 编写测试
- 保持函数短小
- 记录非显而易见的决策

## Git 提交规则
- 提交 git 时，commit message 中不要附加 \`Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>\` 或其他 Co-Authored-By 尾行。
- commit message 应详细描述本次变更的内容、原因和影响范围，建议 3-5 行，包含：变更概述、具体修改点、影响范围。
${agentSectionZh}
${cmdSectionZh}
## 开发工作流
1. 了解现有代码后再进行修改
2. 运行测试以验证更改
3. 更改范围保持聚焦
4. 记录非显而易见的决策

*由 claude-config-generator 生成*
`;
  }

  const agentSection = agents.length ? `
## Agent Teams Usage Guide

This project uses Claude Code Agent Teams. Available sub-agents:

${agents.map(a => `- **@${a}** — .claude/agents/${a}.md`).join('\n')}

### Using Agent Teams
- Type \`@agent-name\` in chat to delegate to a specialized agent
- Agents run in isolated context with domain-specific instructions
- Chain agents: \`@code-reviewer review, then @debugger fix issues\`
- Create new agents in \`.claude/agents/\` directory

### Best Practices
- Assign one task per agent invocation
- Review agent output before merging
- Keep agent definitions focused and up-to-date

### Agent Team Collaboration Rules

When development, debugging, testing, review, or complex task decomposition is needed, Agent Teams should be organized automatically based on the current project's \`.claude/\` configuration, prioritizing reuse of existing capabilities.

#### Configuration Reading Requirements

Before forming a Team, read and understand the following configurations first:

- \`.claude/agents/\`
- \`.claude/commands/\`
- \`.claude/settings*\`
- \`CLAUDE.md\`
- \`.claude/decisions.md\`
- \`.claude/project-boundaries.yaml\`
- \`.claude/safety-rules.md\`
- \`.claude/quality-profile.yaml\`

If some files do not exist, ignore them — do not report errors or block the process.

#### Team Formation Principles

1. Prioritize reusing existing Agents; do not proactively create new roles.
2. Do not assume capabilities or responsibilities that don't exist in the project.
3. Keep the Team "minimal but effective" — avoid role duplication or excessive complexity.
4. Respect project boundaries, existing technical decisions, and safety rules.
5. For missing capabilities, propose additions rather than fabricating Agents.
6. Organize collaboration dynamically based on task complexity; don't force multi-Agent for simple tasks.

#### Agent Definition Requirements

For each Agent participating in collaboration, specify:

- **Role**: The specialized domain
- **Responsibility**: Specific tasks to execute
- **Trigger Conditions**: When to participate
- **Collaboration Rules**: How to coordinate with other Agents

#### Team Output Requirements

When presenting a Team, provide:

- Team topology
- Agent responsibilities and division of work
- Collaboration workflow
- Escalation path
- Suggested additional capabilities for the current project (if any)

#### Collaboration Mode Suggestions

Default working approach:

1. **Developer Agent** — Implements features and modifies code.
2. **Debugger Agent** — Locates issues, analyzes anomalies, and investigates logs.
3. **Tester Agent** — Handles testing strategy, regression verification, and boundary checks.
4. **Reviewer Agent** — Performs final quality review and risk assessment.

The specific organization should be dynamically determined by the project's existing configuration, not a fixed team structure.

#### Basic Principles

- Prioritize reusing existing configuration rather than reinventing roles.
- Prioritize minimal changes rather than large-scale refactoring.
- Prioritize respecting project constraints rather than unilaterally overturning existing decisions.
- Prioritize collaborative complementary capabilities rather than a single Agent handling all tasks.

#### Note

Unless task complexity is high, prefer single-Agent mode. Enable multi-Agent collaboration only when specialized division of work is needed.
` : '';

  const cmdSection = commands.length ? `
## Slash Commands
${commands.map(c => `- \`/${c}\` — ${c} workflow`).join('\n')}
` : '';

  return `# ${projectName}

## Overview
- **Language**: ${language}
- **Type**: ${projectType}
- **Default Model**: ${defaultModel}

## Conventions
- Follow existing code style
- Write tests alongside implementation
- Keep functions small and focused

## Git Commit Rules
- When committing, do not append \`Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>\` or any other Co-Authored-By trailer to commit messages.
- Commit messages should describe the changes in detail, covering what was changed, why, and the scope of impact. Aim for 3-5 lines including: change overview, specific modifications, and affected areas.
${agentSection}
${cmdSection}
## Development Workflow
1. Understand existing code before changes
2. Run tests to verify
3. Keep changes scoped
4. Document non-obvious decisions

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

export async function generateConfig({ targetDir, claudeDir, preset, includeClaudeMd, agents, commands, lang = 'en', dryRun, force, includeDecisionLog = true, includeProjectBoundaries = true, includeSafetyRules = true, includeQualityProfile = true, qualityProfile = 'standard', includeIgnoreRules = true, includeGeneralPrompt = true }) {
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
  };

  const files = [];

  if (dryRun) {
    if (includeClaudeMd) files.push('.claude/CLAUDE.md');
    files.push('.claude/settings.local.json');
    for (const a of agents) files.push(`.claude/agents/${a}.md`);
    for (const c of commands) files.push(`.claude/commands/${c}.md`);
    if (includeDecisionLog) files.push('.claude/decisions.md');
    if (includeProjectBoundaries) files.push('.claude/project-boundaries.yaml');
    if (includeSafetyRules) files.push('.claude/safety-rules.md');
    if (includeQualityProfile) files.push('.claude/quality-profile.yaml');
    if (includeIgnoreRules) files.push('.claudeignore');
    if (includeGeneralPrompt) files.push('.claude/通用prompt.md');
    return files;
  }

  fs.ensureDirSync(claudeDir);

  if (includeClaudeMd) {
    const content = buildClaudeMd(variables, lang);
    fs.writeFileSync(join(claudeDir, 'CLAUDE.md'), content, 'utf-8');
    files.push('.claude/CLAUDE.md');
  }

  await generateSettings(variables, resolveTemplatesDir(), targetDir, lang);
  files.push('.claude/settings.local.json');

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

  return files;
}
