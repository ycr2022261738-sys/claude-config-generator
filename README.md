# claude-config-generator

为 [Claude Code](https://claude.ai/code) 项目自动生成 `.claude/` 配置目录的工具。提供 CLI（Node.js）和桌面端（Qt/PySide6）两种使用方式。

## 功能

运行 `npx claude-config-generator init` 后自动创建：

- **CLAUDE.md** — 项目记忆文件，包含技术栈、编码规范、开发命令和 Agent Teams 使用指南
- **子代理 (agents/)** — 14 种预定义专业代理，通过 `@agent-name` 调用
- **快捷命令 (commands/)** — 5 种预设斜杠命令（`/review`、`/test`、`/deploy`、`/lint`、`/migrate`）
- **本地配置 (settings.local.json)** — 权限、钩子、模型偏好、环境变量
- **项目增强文件** — 架构决策记录、项目边界约束、反幻觉安全规则、质量配置、上下文排除规则

## 快速开始

```bash
cd my-project
npx claude-config-generator init          # 交互式
npx claude-config-generator init --preset fullstack --yes  # 非交互
npx claude-config-generator init --preset backend --lang zh --yes  # 中文
claude                                     # 启动 Claude Code
```

## 在 Claude Code 中调用 Agent

生成 `.claude/` 配置后，启动 `claude`，在对话框中即可调用 Agent 和命令。

### 单 Agent 调用

在对话中直接 `@agent名` + 任务描述：

```
@code-reviewer 审查 src/auth/ 目录的代码安全性，重点关注 SQL 注入和 XSS 风险
@architect 设计文件上传模块的架构方案，需要考虑分片上传和断点续传
@debugger 排查 src/api/user.ts 中 POST /login 接口偶发 500 错误的原因
@tester 为新实现的订单退款功能编写测试用例，覆盖正常退款、重复退款、超时退款场景
@frontend-developer 实现用户设置页面的暗色模式切换组件
@backend-developer 实现订单模块的 RESTful API，包含创建、查询、取消、退款四个接口
@database-specialist 设计订单表的索引方案，核心查询是按用户 ID + 时间范围分页
@devops-engineer 配置 GitHub Actions CI 流水线，提交时自动 lint + test + build
@documentation-writer 为 src/api/ 目录下的所有接口编写 API 文档
```

### Agent 团队协作

复杂任务用 `@project-coordinator` 组建团队，协同完成：

**代码重构：**

```
@project-coordinator 组建团队，重构 src/ 目录下的旧代码。

流程：
1. @architect 分析 src/ 现有结构，识别耦合过紧的模块和可优化点，输出重构方案
2. 按照方案分步执行重构，每步保持最小可测试粒度
3. @code-reviewer 审查所有重构变更，确保不破坏对外接口
4. @tester 运行全量测试，验证重构后功能不受影响
5. @documentation-writer 更新受影响的 API 文档

每步完成后暂停确认再继续。
```

**新功能开发：**

```
@project-coordinator 组建团队，开发文件导出功能（支持 PDF / Excel / CSV 三种格式）。

流程：
1. @architect 设计导出模块的架构，确定文件组织方式和公共接口
2. @backend-developer 实现后端导出逻辑和 API
3. @frontend-developer 实现前端导出按钮、格式选择器和下载交互
4. @code-reviewer 审查完整实现
5. @tester 编写测试并运行全量测试
```

**Bug 修复：**

```
@project-coordinator 组建团队，修复用户反馈的订单列表加载缓慢问题。

流程：
1. @debugger 定位性能瓶颈（数据库查询 / 前端渲染 / 网络请求）
2. 根据定位结果修复
3. @code-reviewer 审查修复代码
4. @tester 验证性能改善并确保无回归
```

### 使用斜杠命令

Agent 团队之外，也可以通过 `/命令` 触发快捷工作流：

| 命令 | 输入示例 |
|------|---------|
| `/review` | `/review` — 自动审查当前暂存变更 |
| `/test` | `/test` — 运行测试套件并分析失败原因 |
| `/deploy` | `/deploy` — 构建、部署、冒烟测试 |
| `/lint` | `/lint` — 运行代码检查并分类报告 |
| `/migrate` | `/migrate` — 数据库迁移执行与验证 |

### 不使用 Agent（直接对话）

不需要 Agent 时，正常对话即可，Claude Code 会自动加载 `CLAUDE.md` 中的项目上下文：

```
这个项目的目录结构是怎样的？
帮我写一个 utils/formatDate.ts 工具函数
为什么这个 API 返回 404，帮我看看路由配置
```

## 桌面端 (Qt)

```bash
cd qt-app
pip install -r requirements.txt
python main.py
```

提供图形化界面，支持所有预设模板、交互式代理/命令选择、中文/英文切换、技术栈配置，功能与 CLI 完全对等。

## 命令选项

| 选项 | 说明 |
|------|------|
| `--preset <name>` | 预设模板：`fullstack`、`backend`、`cli`、`frontend`、`embedded`、`mobile`、`refactor`、`all`、`custom` |
| `--lang <lang>` | 生成语言：`zh`（中文）、`en`（英文，默认） |
| `-y, --yes` | 非交互模式，使用预设默认值 |
| `-f, --force` | 强制覆盖（旧文件自动备份为 `.bak.<timestamp>`） |
| `--dry-run` | 预览模式，不实际写入 |
| `--help` / `--version` | 帮助 / 版本 |

## 预设模板

| 预设 | 适用场景 | 默认代理 | 命令 |
|------|---------|---------|------|
| `fullstack` | 全栈 Web 应用 | 9 | review, test, deploy |
| `backend` | 后端 API 服务 | 6 | review, test, deploy |
| `cli` | CLI 命令行工具 | 3 | review, test |
| `frontend` | 纯前端开发 | 7 | review, test, deploy |
| `embedded` | 嵌入式 / IoT | 7 | review, test |
| `mobile` | 移动端 App | 7 | review, test, deploy |
| `refactor` | 代码重构 | 6 | review, test |
| `all` | 全部代理 | 13 | review, test, deploy |
| `custom` | 自定义 | 交互式勾选 | 交互式勾选 |

## 生成的目录结构

```
.claude/
├── CLAUDE.md                   # 项目记忆 + Agent Teams 指南
├── settings.local.json         # 权限、钩子、环境变量
├── decisions.md                # 架构决策记录 (ADR)
├── project-boundaries.yaml     # 项目修改边界约束
├── safety-rules.md             # 反幻觉安全规则
├── quality-profile.yaml        # 质量配置 (prototype/standard/strict)
├── agents/
│   ├── code-reviewer.md        # 代码审查
│   ├── debugger.md             # 调试排错
│   ├── architect.md            # 架构设计
│   ├── tester.md               # 测试
│   ├── frontend-developer.md  # 前端开发
│   ├── backend-developer.md   # 后端开发
│   ├── ui-ux-designer.md      # UI/UX 设计
│   ├── devops-engineer.md     # DevOps
│   ├── database-specialist.md # 数据库
│   ├── project-coordinator.md # 项目协调
│   ├── documentation-writer.md # 文档编写
│   ├── embedded-developer.md  # 嵌入式开发
│   ├── mobile-developer.md    # 移动端开发
│   └── cli-tester.md           # CLI 测试
└── commands/
    ├── review.md               # /review
    ├── test.md                 # /test
    ├── deploy.md               # /deploy
    ├── lint.md                 # /lint
    └── migrate.md              # /migrate
```

项目根目录下还会生成 `.claudeignore`（上下文排除规则）。

## 生成内容说明

### CLAUDE.md
Claude Code 启动时自动加载，包含项目技术栈、目录结构、编码规范、开发命令，以及完整的 Agent Teams 使用指南和项目增强文件引用。

### 子代理 (agents/)
每个代理定义文件包含角色描述、可用工具和专业工作流程。在对话中通过 `@agent名` 调用，具体 prompt 示例见上方「在 Claude Code 中调用 Agent」章节。

### 快捷命令 (commands/)
通过 `/命令名` 触发预设工作流：

| 命令 | 功能 |
|------|------|
| `/review` | 审查暂存变更（正确性、安全性、性能、边界情况） |
| `/test` | 运行测试套件并分析失败原因 |
| `/deploy` | 构建、部署、冒烟测试、回滚方案 |
| `/lint` | 运行代码检查并分类报告 |
| `/migrate` | 数据库迁移执行与验证 |

### settings.local.json
配置权限控制（允许/禁止的工具和命令模式）、钩子（PostToolUse 自动 lint、Stop 记录日志）、环境变量（NODE_ENV、DATABASE_URL 等）。

### 项目增强文件（默认启用）

| 文件 | 用途 |
|------|------|
| `decisions.md` | 架构决策记录 — 记录技术选型理由，避免反复推翻 |
| `project-boundaries.yaml` | 项目边界 — 约束修改范围，防止过度重构 |
| `safety-rules.md` | 安全规则 — 先读代码再改、不编造 API、优先最小修改 |
| `quality-profile.yaml` | 质量配置 — prototype / standard / strict 三档可选 |
| `.claudeignore` | 排除 node_modules、dist、二进制文件等，减少上下文噪声 |

## 构建 exe

```bash
# CLI (Node.js → exe)
npm install
npm run build:exe          # Windows
npm run build:exe:all      # 全平台

# 桌面端 (Python → exe)
cd qt-app
pip install pyinstaller
python -m PyInstaller --onefile --windowed --name claude-config-generator-qt --clean main.py

# 输出在 dist/ 目录
```

## 开发

```bash
# CLI
npm install
node bin/cli.mjs init --dry-run
npm test

# 桌面端 (Qt)
cd qt-app
pip install -r requirements.txt
python main.py
```

### 项目结构

```
src/
├── index.js                  # 库 API 入口
├── generators/
│   ├── config-generator.js   # 主配置生成（CLI + 库共用）
│   └── settings-generator.js # 本地设置生成
├── cli/
│   └── commands.js           # ESM CLI 交互流程
├── utils/
│   ├── backup.js             # 文件备份/恢复
│   └── template.js           # 模板渲染引擎
└── prompts/
    └── questions.js          # 交互式提示
bin/
├── cli.cjs                   # CJS CLI（自包含）
└── cli.mjs                   # ESM CLI 入口
qt-app/
├── main.py                   # PySide6 桌面端
└── generator.py              # Python 配置生成（加载共享数据）
data/
└── tech-stacks.json          # 共享数据中心（Node.js/Python 共用）
templates/                    # 模板文件（代理、命令、规则等）
tests/                        # 测试套件
```

## 环境要求

- **CLI**: Node.js >= 18, npm
- **桌面端**: Python >= 3.9, PySide6
- **exe**: Windows x64，无需额外依赖

## FAQ

**Q: 已有 `.claude/` 目录，运行会覆盖吗？**
默认提示确认。`--force` 强制覆盖并自动备份为 `.bak.<timestamp>`。

**Q: 如何预览不写入？**
使用 `--dry-run`。

**Q: 子代理和命令有什么区别？**
子代理（`@name`）是独立 AI 角色，可多轮对话；命令（`/name`）是固定工作流快捷方式。

**Q: 生成的文件可以手动修改吗？**
所有文件均为纯文本，可随时编辑。

## 许可证

MIT
