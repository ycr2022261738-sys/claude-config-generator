# claude-config-generator

一个轻量级 CLI 工具，通过交互式问答为 [Claude Code](https://claude.ai/code) 项目自动生成 `.claude/` 配置目录。

## 功能简介

运行 `npx claude-config-generator init` 后，自动创建以下内容：

- **CLAUDE.md** — 项目记忆文件，包含专属的 Agent Teams 使用指南
- **子代理 (agents/)** — 预定义的专业代理（代码审查员、调试器、架构师、测试员）
- **快捷命令 (commands/)** — 预设的斜杠命令，如 `/review`、`/test`、`/deploy`
- **本地配置 (settings.local.json)** — 权限、钩子、模型偏好的本地配置模板

## 使用方式

### 方式一：npx 直接运行（推荐）

```bash
# 交互式初始化
npx claude-config-generator init

# 使用预设模板 + 非交互模式（跳过所有问答）
npx claude-config-generator init --preset backend --yes

# 预览将要生成的文件（不实际写入）
npx claude-config-generator init --preset fullstack --dry-run

# 强制覆盖已有配置（自动备份为 .bak）
npx claude-config-generator init --force
```

### 方式二：下载 exe 直接运行（无需安装 Node.js）

从 [Releases](https://github.com/your-repo/releases) 页面下载 `claude-config-generator.exe`，双击或在终端中运行。

**双击运行** 会进入交互式菜单，首先选择语言（中文 / English），然后可选择：生成配置、查看用法说明、退出。全程无需手动输入命令行参数。

双击后的完整流程：
1. 选择语言（中文 / English）
2. 选择操作：生成配置 / 查看用法说明 / 退出
3. 选择"生成配置"后，选择预设模板（Fullstack / Backend / CLI）
4. 进入交互式问答，选择要生成的代理和命令
5. 确认后生成 .claude/ 配置目录

```cmd
:: 终端中使用
claude-config-generator.exe init
claude-config-generator.exe init --preset cli --yes
claude-config-generator.exe init --dry-run
```

## 命令选项

| 选项 | 说明 |
|------|------|
| `init` | 初始化 `.claude/` 配置目录 |
| `--preset <name>` | 选择预设模板：`fullstack`（默认）、`backend`、`cli`、`frontend`、`embedded`、`mobile` |
| `-y, --yes` | 非交互模式，使用预设默认值，跳过所有问答 |
| `-f, --force` | 强制覆盖已有文件（自动备份旧文件为 `.bak`） |
| `--dry-run` | 预览模式：只显示会创建哪些文件，不实际写入 |
| `--help` | 显示帮助信息 |
| `--version` | 显示版本号 |

### 预设模板对比

| 预设 | 适用场景 | 默认代理数 | 包含命令 |
|------|---------|-----------|---------|
| `fullstack` | 全栈 Web 应用 | 9 个（审查/调试/架构/测试/前后端/UI/DevOps/数据库） | review, test, deploy |
| `backend` | 后端 API 服务 | 6 个（审查/调试/架构/后端/数据库/DevOps） | review, test, deploy |
| `cli` | CLI 命令行工具 | 3 个（审查/调试/测试） | review, test |
| `frontend` | 纯前端开发 | 7 个（前端/UI/审查/调试/测试/项目协调/文档） | review, test, deploy |
| `embedded` | 嵌入式 / IoT 开发 | 7 个（审查/调试/架构/测试/嵌入式/DevOps/文档） | review, test |
| `mobile` | 移动端 App 开发 | 7 个（审查/调试/架构/测试/移动端/UI/项目协调） | review, test, deploy |
| `refactor` | 代码重构 | 6 个（审查/调试/架构/测试/项目协调/文档） | review, test |

可选额外代理（交互模式下可勾选）：项目协调、文档编写、嵌入式开发、移动端开发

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

## 许可证

MIT
