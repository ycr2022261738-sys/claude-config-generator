# claude-config-generator

一个轻量级 CLI 工具，通过交互式问答为 [Claude Code](https://claude.ai/code) 项目自动生成 `.claude/` 配置目录。

## 功能简介

运行 `npx claude-config-generator init` 后，自动创建以下内容：

- **CLAUDE.md** — 项目记忆文件，包含专属的 Agent Teams 使用指南、编码规范、开发命令、环境配置等。Claude Code 启动时会自动读取该文件，作为项目级系统提示词。
- **子代理 (agents/)** — 预定义的专业代理（代码审查员、调试器、架构师、测试员、前端/后端开发等）。在 Claude Code 中通过 `@agent-name` 即可调用。
- **快捷命令 (commands/)** — 预设的斜杠命令，如 `/review`（代码审查）、`/test`（运行测试）、`/deploy`（部署）。生成后在 Claude Code 中直接输入命令名即可执行。
- **本地配置 (settings.local.json)** — 权限控制、钩子脚本（Hooks）、模型偏好等本地配置，让 Claude Code 的行为符合项目需求。

## 快速开始（5 分钟上手）

### 第一步：生成配置

在项目根目录下执行：

```bash
# 进入你的项目目录
cd my-project

# 运行生成器（交互式，按提示选择即可）
npx claude-config-generator init
```

按提示选择预设模板、技术栈、需要的子代理和命令，确认后即生成 `.claude/` 目录。

```bash
# 或者一条命令搞定（非交互模式）
npx claude-config-generator init --preset fullstack --yes
```

### 第二步：启动 Claude Code

```bash
# 在项目目录下启动 Claude Code
claude
```

Claude Code 启动时会自动检测项目根目录下的 `.claude/` 配置，并加载：

1. **CLAUDE.md** — 作为项目记忆，告诉 Claude 这个项目的技术栈、结构、规范和可用资源
2. **settings.local.json** — 应用权限、钩子、模型等本地设置
3. **agents/** — 注册自定义子代理，可通过 `@agent-name` 调用
4. **commands/** — 注册斜杠命令，直接输入 `/review` 等即可执行

### 第三步：开始使用

在 Claude Code 对话中：

```
# 调用子代理进行代码审查
@code-reviewer 审查我今天的所有变更

# 执行快捷命令
/review

# 启动 Agent Team 进行大型任务
帮我把这个模块重构一下，用 Agent Team 来做
```

## 使用方式

### 方式一：npx 直接运行（推荐，需 Node.js >= 18）

```bash
# 交互式初始化（含中文/英文选择、预设模板选择、技术栈选择等）
npx claude-config-generator init

# 使用预设模板 + 非交互模式（跳过所有问答）
npx claude-config-generator init --preset backend --yes

# 生成中文配置
npx claude-config-generator init --lang zh

# 预览将要生成的文件（不实际写入）
npx claude-config-generator init --preset fullstack --dry-run

# 强制覆盖已有配置（旧文件自动备份为 .bak）
npx claude-config-generator init --force
```

### 方式二：下载 exe 直接运行（无需安装 Node.js）

从 [Releases](https://github.com/your-repo/releases) 页面下载 `claude-config-generator.exe`。

**双击运行** — 无需终端，进入图形化交互菜单：

```
============================================
  Claude Config Generator  v1.0.0
============================================

请选择语言 / Select Language:
  1. 中文
  2. English

选择操作:
  1. 生成配置
  2. 查看用法说明
  3. 退出

选择预设模板:
  1. Fullstack — 全栈 Web 应用
  2. Backend — 后端 API 服务
  3. CLI — 命令行工具
  4. Frontend — 纯前端开发
  5. Embedded — 嵌入式 / IoT
  6. Mobile — 移动端 App
  7. Refactor — 代码重构

选择技术栈组合:
  ...

选择子代理、命令 → 确认生成 → 完成！
```

**终端中使用** — 与 npx 相同的命令行体验：

```cmd
claude-config-generator.exe init
claude-config-generator.exe init --preset cli --yes --lang zh
claude-config-generator.exe init --dry-run
```

## 命令选项

| 选项 | 说明 |
|------|------|
| `init` | 初始化 `.claude/` 配置目录 |
| `--preset <name>` | 选择预设模板：`fullstack`（默认）、`backend`、`cli`、`frontend`、`embedded`、`mobile`、`refactor`、`all`、`custom` |
| `--lang <lang>` | 生成内容的语言：`zh`（中文）、`en`（英文，默认） |
| `-y, --yes` | 非交互模式，使用预设默认值，跳过所有问答 |
| `-f, --force` | 强制覆盖已有文件（自动备份旧文件为 `.bak`） |
| `--dry-run` | 预览模式：只显示会创建哪些文件，不实际写入 |
| `--help` | 显示帮助信息 |
| `--version` | 显示版本号 |

## 交互式操作详解

以下是完整的交互式配置流程（运行 `npx claude-config-generator init` 或双击 exe 后）：

### 步骤 1：选择语言

```
请选择语言 / Select Language:
  1. 中文 — 所有生成的 md 文件、提示信息均使用中文
  2. English — All generated content in English
```

### 步骤 2：选择预设模板

```
选择预设模板:
  1. Fullstack (全栈 Web 应用) — 前后端分离或全栈项目
  2. Backend (后端 API 服务) — 纯后端、微服务、API 项目
  3. CLI (命令行工具) — Node.js CLI 工具
  4. Frontend (纯前端开发) — React/Vue 等纯前端项目
  5. Embedded (嵌入式 / IoT) — 嵌入式 C/C++/Rust 开发
  6. Mobile (移动端 App) — React Native/Flutter 移动端开发
  7. Refactor (代码重构) — 对现有代码进行内容与结构重构
  8. All (一键全部代理) — 一次性添加全部 13 个子代理
  9. Custom (自定义配置) — 自定义选择子代理和技术栈
```

### 步骤 3：选择子代理

**标准预设**：默认勾选该预设推荐的代理，可自由增减：

```
选择子代理:（默认选中预设推荐的代理）
  ◉ 代码审查 (Code Reviewer)
  ◉ 调试排错 (Debugger)
  ◉ 架构设计 (Architect)
  ◉ 测试 (Tester)
  ◯ 前端开发 (Frontend Dev)
  ◯ 后端开发 (Backend Dev)
  ◯ UI/UX 设计 (UI/UX Designer)
  ◯ DevOps 工程师 (DevOps Engineer)
  ◯ 数据库设计 (Database Specialist)
  ◯ 项目协调 (Project Coordinator)
  ◯ 文档编写 (Documentation Writer)
  ◯ 嵌入式开发 (Embedded Dev)
  ◯ 移动端开发 (Mobile Dev)
```

选择后立即回显：`已选代理: 代码审查, 调试排错, 架构设计, 测试`

**All 预设**：自动选中全部 13 个代理，跳过此步骤。

**Custom 预设**：全部不勾选，自由选择。选择后同样回显已选列表。

### 步骤 4：选择技术栈

**标准预设（fullstack/backend 等）**：从预设定义好的前后端技术栈组合中选择：

```
选择技术栈组合:
  React + Node.js/Express
  React + Python/FastAPI
  Vue + Node.js/Express
  Next.js + Node.js/Express
  React + Java/Spring Boot
  ...
```

**All 预设**：与 fullstack 相同的技术栈组合选项。

**Custom 预设**：根据已选代理的角色自动过滤相关技术栈（不展示无关栈），并标注每个技术栈建议用于哪些代理：

```
选择技术栈（括号内为建议使用的子代理）:
  ◉ React (建议: 前端开发、UI/UX 设计)
  ◉ Node.js/Express (建议: 后端开发)
  ◯ PostgreSQL (建议: 数据库专家)
  ◯ Docker (建议: DevOps 工程师)
  ...
```

选择完毕后自动回显干净的已选列表（不含括号提示）：`已选技术栈: React, Node.js/Express, PostgreSQL`

refactor 预设额外提供**通用选项**——不指定技术栈，使用项目现有技术栈进行重构。

支持的技术栈涵盖：前端（React, Vue, Angular, Svelte, Next.js, Nuxt）、后端（Node.js/Express, Python/FastAPI, Python/Django, Go, Java/Spring, Rust, C#/.NET, Ruby/Rails, PHP/Laravel）、移动端（React Native, Flutter, Swift/iOS, Kotlin/Android）、嵌入式（C, C++, Rust, Zig）、数据库（PostgreSQL, MySQL, MongoDB, Redis, SQLite）、DevOps（Docker, Kubernetes, GitHub Actions, Terraform）。

### 步骤 5：选择快捷命令

```
选择快捷命令:
  ◉ /review — 代码审查
  ◉ /test — 运行测试
  ◯ /deploy — 部署
```

### 步骤 6：配置摘要预览

选择完毕后，系统展示完整摘要供复核：

```
── 配置摘要 ──
  代理 (3): 前端开发 (React), 后端开发 (Node.js/Express), 数据库专家 (PostgreSQL)
  技术栈: React + Node.js/Express + PostgreSQL
  命令 (2): review, test
```

### 步骤 7：确认生成

```
确认生成配置？(Y/n)
```

确认后，`.claude/` 目录即刻生成，即可在 Claude Code 中使用。

> **提示**：所有列表和复选框选项均直接全部列出，无需滚动。

## 预设模板对比

| 预设 | 适用场景 | 默认代理数 | 包含命令 |
|------|---------|-----------|---------|
| `fullstack` | 全栈 Web 应用 | 9 个（审查/调试/架构/测试/前后端/UI/DevOps/数据库） | review, test, deploy |
| `backend` | 后端 API 服务 | 6 个（审查/调试/架构/后端/数据库/DevOps） | review, test, deploy |
| `cli` | CLI 命令行工具 | 3 个（审查/调试/测试） | review, test |
| `frontend` | 纯前端开发 | 7 个（前端/UI/审查/调试/测试/项目协调/文档） | review, test, deploy |
| `embedded` | 嵌入式 / IoT 开发 | 7 个（审查/调试/架构/测试/嵌入式/DevOps/文档） | review, test |
| `mobile` | 移动端 App 开发 | 7 个（审查/调试/架构/测试/移动端/UI/项目协调） | review, test, deploy |
| `refactor` | 代码重构 | 6 个（审查/调试/架构/测试/项目协调/文档） | review, test |
| `all` | 一键全部代理 | 13 个（全部代理角色） | review, test, deploy |
| `custom` | 自定义配置 | 0 个（交互式自行勾选） | 0 个（交互式自行勾选） |

> 除 `all` 和 `custom` 外，各预设均可通过交互模式额外勾选未默认包含的代理。

> **refactor 预设特别说明**：交互模式下可选择 6 种技术栈组合（JS/TS、Python、Java、Go、Rust），也可选择 **"通用"** 选项——不指定任何技术栈，直接使用项目现有技术栈进行内容和结构重构。重构完成后，`@documentation-writer` 子代理会生成完整的重构文档（含前后对比、架构变更、API 文档、迁移指南等）。生成的 CLAUDE.md 会包含完整的 6 步重构工作流指南。

> **custom 预设特别说明**：选择自定义后，首先通过复选框从 13 个代理中勾选需要的代理，然后系统会根据所选代理的角色自动匹配并展示相关技术栈（每个技术栈标注建议用于哪些代理），通过复选框一次性勾选所需技术栈。每个代理文件会记录其对应的技术栈信息。

## 生成后的目录结构

```
.claude/
├── CLAUDE.md                 # 项目记忆 + Agent Teams 使用指南
├── settings.local.json       # 本地配置（权限、钩子、模型）
├── agents/
│   ├── code-reviewer.md      # 代码审查
│   ├── debugger.md           # 调试排错
│   ├── architect.md          # 架构设计
│   ├── tester.md             # 测试
│   ├── frontend-developer.md # 前端开发
│   ├── backend-developer.md  # 后端开发
│   ├── ui-ux-designer.md     # UI/UX 设计
│   ├── devops-engineer.md    # DevOps 工程师
│   ├── database-specialist.md # 数据库设计
│   ├── project-coordinator.md # 项目协调（可选）
│   ├── documentation-writer.md # 文档编写（可选）
│   ├── embedded-developer.md  # 嵌入式开发（可选）
│   └── mobile-developer.md    # 移动端开发（可选）
└── commands/
    ├── review.md             # /review 命令
    ├── test.md               # /test 命令
    └── deploy.md             # /deploy 命令
```

## 生成后如何使用

### 1. CLAUDE.md — 项目记忆文件

**作用**：Claude Code 启动时会自动读取 `CLAUDE.md`，将其作为项目级系统提示词的一部分。这相当于告诉 Claude：

- 这个项目叫什么、做什么的
- 用了什么技术栈（前端框架、后端框架、数据库等）
- 项目目录结构是怎样的
- 编码规范是什么
- 有哪些开发命令可用（构建、测试、检查、运行）
- 如何创建和管理 Agent Teams

**使用方式**：无需手动操作，启动 `claude` 后自动生效。可以在对话中直接引用 CLAUDE.md 中的内容：

```
帮我按照 CLAUDE.md 中的编码规范重构这个组件
```

**手动编辑**：可以随时修改 `CLAUDE.md` 来更新项目信息。Claude Code 会在下次对话时读取最新内容。

### 2. agents/ — 子代理

**作用**：每个 `.md` 文件定义一个专业子代理，包含其角色、职责、工作流程。Claude Code 可在对话中通过 `@agent-name` 动态创建对应角色的子代理。

**使用方式**：

```
# 在 Claude Code 中直接 @ 调用
@code-reviewer 审查 src/auth/ 目录下的代码安全性

@debugger 调查用户登录超时的 bug，日志在 logs/auth.log

@architect 设计一个新模块来处理文件上传和转换

@tester 为 src/utils/helpers.ts 编写单元测试
```

**Agent Teams 模式**：对于复杂任务，Claude Code 可以同时启动多个子代理协作：

```
帮我把支付模块重构一下，启动 Agent Teams：
- @architect 出方案
- @backend-developer 实现
- @code-reviewer 审查
- @tester 写测试
```

CLAUDE.md 中已包含完整的 Agent Teams 使用指南，Claude 会自动参考。

**代理列表**：

| 代理 | ID | 职责 |
|------|-----|------|
| 代码审查员 | `@code-reviewer` | 审查代码质量、安全性、性能、边界情况 |
| 调试员 | `@debugger` | 系统化诊断和修复 bug |
| 架构师 | `@architect` | 设计系统架构、组件结构、数据流 |
| 测试员 | `@tester` | 编写和运行测试，覆盖边界情况 |
| 前端开发 | `@frontend-developer` | 前端 UI 组件和页面开发 |
| 后端开发 | `@backend-developer` | 后端 API 和业务逻辑开发 |
| UI/UX 设计师 | `@ui-ux-designer` | UI 布局、交互设计、视觉优化 |
| DevOps 工程师 | `@devops-engineer` | CI/CD、部署、基础设施 |
| 数据库专家 | `@database-specialist` | 数据库设计、SQL 优化、迁移 |
| 项目协调 | `@project-coordinator` | 任务分解、进度跟踪、团队协调 |
| 文档编写 | `@documentation-writer` | API 文档、README、迁移指南 |
| 嵌入式开发 | `@embedded-developer` | 嵌入式 C/C++/Rust 开发 |
| 移动端开发 | `@mobile-developer` | React Native/Flutter 移动端开发 |

### 3. commands/ — 快捷命令

**作用**：每个命令文件定义了一个斜杠命令的完整工作流。在 Claude Code 中输入 `/命令名` 即可触发预设的完整流程。

**使用方式**：

```
# 代码审查 — 自动检查暂存变更
/review

# 运行测试 — 执行测试套件并报告
/test

# 部署 — 部署到目标环境
/deploy
```

**命令说明**：

| 命令 | 功能 | 工作内容 |
|------|------|---------|
| `/review` | 代码审查 | 读取 `git diff --cached`，分析正确性、安全性、性能、错误处理、边界情况，输出分级审查报告 |
| `/test` | 运行测试 | 执行测试套件，分析失败原因，提供修复建议，验证覆盖率 |
| `/deploy` | 项目部署 | 检查预部署条件（测试通过、lint 通过），执行部署命令，验证部署结果，提供回滚方案 |

### 4. settings.local.json — 本地配置

**作用**：配置 Claude Code 的权限、钩子、环境变量、模型偏好等。此文件随项目分发，每个开发者可以有自己的本地覆盖。

**主要配置项**：

| 配置区域 | 说明 |
|---------|------|
| `model` | 默认模型（可选：`claude-sonnet-4-6`、`claude-opus-4-7`、`claude-haiku-4-5`、`deepseek-v4-pro`、`deepseek-v4-flash`、`mimo-v2.5-pro`、`mimo-v2.5`） |
| `permissions.allow` | 允许的工具列表（read, edit, bash, write 等） |
| `permissions.custom.bash.allow_patterns` | 允许的 bash 命令模式（npm, node, git, docker 等） |
| `permissions.custom.bash.deny_patterns` | 禁止的危险命令（rm -rf /, mkfs.*, dd.* 等） |
| `hooks.PreToolUse` | 工具使用前钩子（如 Bash 操作前自动 lint + test） |
| `hooks.PostToolUse` | 工具使用后钩子（如部署后自动冒烟测试） |
| `hooks.Stop` | 错误停止时钩子（记录错误日志） |
| `env` | 环境变量（NODE_ENV, LOG_LEVEL, APP_PORT, DATABASE_URL 等） |
| `agent_settings` | 代理设置（max_tokens, temperature, team 默认值） |

**使用方式**：自动生效，也可手动编辑以调整权限和钩子行为。

## 完整操作流程示例

### 示例 1：新项目初始化

```bash
# 1. 创建新项目
mkdir my-api && cd my-api
git init

# 2. 一键生成后端配置（非交互模式）
npx claude-config-generator init --preset backend --lang zh --yes

# 3. 查看生成的配置
ls .claude/
# CLAUDE.md  agents/  commands/  settings.local.json

# 4. 启动 Claude Code
claude

# 5. 在 Claude Code 对话中使用
# > @code-reviewer 审查今天的所有变更
# > /test
```

### 示例 2：现有项目重构

```bash
# 1. 进入现有项目
cd legacy-app

# 2. 交互式生成重构配置
npx claude-config-generator init --preset refactor --lang zh

# 在交互中选择"通用"（不指定技术栈）
# 使用项目现有技术栈进行重构

# 3. 启动 Claude Code
claude

# 4. 启动重构流程
# Claude 会参考 CLAUDE.md 中的"重构工作流"章节，
# 按照 6 步流程（分析→计划→执行→审查→测试→文档）进行重构
```

### 示例 3：强制更新配置

```bash
# 已有 .claude/ 目录，想用新模板覆盖
# --force 会自动备份旧文件为 .bak
npx claude-config-generator init --preset fullstack --force

# 旧文件会被备份为 .bak.2026-05-23T... 格式
```

### 示例 4：自定义配置（按需选择代理和技术栈）

```bash
# 进入项目目录
cd my-custom-project

# 交互式自定义生成
npx claude-config-generator init --preset custom --lang zh

# 交互流程：
# 1. 选择语言（如中文）
# 2. 确认创建 CLAUDE.md
# 3. 复选框勾选需要的代理（如 Frontend Dev、Database Specialist）
# 4. 复选框勾选相应的技术栈（如 React、PostgreSQL）
#    系统会标注每个技术栈建议用于哪些代理
# 5. 选择快捷命令
# 6. 确认生成
```

## 构建可执行文件 (exe)

如果你想自己从源码构建 exe：

```bash
# 1. 克隆项目并安装依赖
git clone <your-repo-url>
cd claude-config-generator
npm install

# 2. 构建 Windows exe
npm run build:exe

# 3. 构建其他平台
npm run build:exe:mac      # macOS
npm run build:exe:linux    # Linux
npm run build:exe:all      # 全部平台

# 输出在 dist/ 目录下
```

## 开发指南

```bash
# 安装依赖
npm install

# 本地测试 CLI
node bin/cli.mjs init --dry-run
node bin/cli.mjs init --preset backend --yes

# 运行测试套件（74 个测试）
npm test

# 直接启动
npm start
```

## 项目结构

```
claude-config-generator/
├── dist/
│   └── claude-config-generator.exe   # 独立可执行文件 (~45MB)
├── bin/
│   ├── cli.cjs                       # CJS 入口（pkg 打包用）
│   └── cli.mjs                       # ESM 入口（npm/node 用）
├── src/
│   ├── index.js                      # 公共 API
│   ├── cli/commands.js               # 命令路由 + 交互流程
│   ├── generators/                   # 生成器模块
│   ├── prompts/                      # 交互问答定义
│   └── utils/                        # 工具函数（模板引擎、备份、合并）
├── templates/                        # 14+ 个模板文件（{{占位符}} 语法）
├── tests/                            # 74 个测试用例
├── scripts/build-exe.cjs             # exe 构建脚本
└── package.json
```

## 环境要求

- **npx 方式**: Node.js >= 18
- **exe 方式**: Windows x64，无需安装任何依赖

## 常见问题

### Q: 生成的配置可以手动修改吗？

可以。所有 `.claude/` 下的文件都是纯文本文件，可以直接编辑。修改后在下次 Claude Code 对话中生效。

### Q: 已有 .claude/ 目录，再运行会覆盖吗？

默认会提示是否覆盖。使用 `--force` 选项会强制覆盖，且自动将旧文件备份为 `.bak.<timestamp>` 格式。

### Q: 如何只预览不实际写入？

使用 `--dry-run` 选项，会列出所有将要创建的文件，但不实际写入磁盘。

### Q: 生成的 settings.local.json 的钩子不生效？

请确认钩子的 `command` 字段中的命令在你的环境中可用。例如 `npm run lint` 需要项目有对应的 npm script。可以手动修改 `settings.local.json` 调整钩子命令。

### Q: 子代理和命令有什么区别？

- **子代理 (agents)** — 独立的 AI 角色，通过 `@name` 调用，可进行多轮对话完成复杂任务
- **命令 (commands)** — 预设的快捷工作流，通过 `/name` 触发，执行固定流程

### Q: 可以在多个项目中使用吗？

可以。在每个项目根目录下运行生成器即可为该项目创建专属的 `.claude/` 配置。

## 许可证

MIT
