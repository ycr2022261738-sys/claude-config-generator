# claude-config-generator

为 [Claude Code](https://claude.ai/code) 项目自动生成 `.claude/` 配置目录的桌面端工具（Qt/PySide6）。

## 功能

生成 `.claude/` 配置目录，包含：

- **CLAUDE.md** — 项目记忆文件，包含技术栈、编码规范、开发命令和 Agent Teams 使用指南
- **子代理 (agents/)** — 13 种预定义专业代理，通过 `@agent-name` 调用
- **快捷命令 (commands/)** — 3 种预设斜杠命令（`/review`、`/test`、`/deploy`）
- **项目配置 (settings.json + settings.local.json)** — 权限、钩子、模型偏好（支持 DeepSeek V4 Pro/Flash、Claude Opus/Sonnet/Haiku）、每个 Agent 独立模型配置、环境变量
- **项目增强文件** — 架构决策记录、修改记录池、安全规则、质量配置、上下文排除规则
- **全中文输出** — 所有生成的配置文件均为简体中文

## 快速开始

```bash
pip install -r requirements.txt
python main.py
```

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

## 项目结构

```
src/
├── app.py                 # main() 入口，初始化 QApplication
├── core/                  # 纯逻辑，无 UI 依赖
│   ├── data.py            # 加载 tech-stacks.json + JSON Schema 校验
│   ├── renderer.py        # 模板渲染引擎
│   ├── generator.py       # generate_config 主入口
│   └── builders/          # 内容构建器（按职责拆分）
│       ├── tech_stack.py  #   技术栈映射
│       ├── commands.py    #   命令内容
│       ├── claude_md.py   #   CLAUDE.md
│       ├── settings.py    #   settings.json
│       ├── content.py     #   辅助文件（decisions、safety-rules 等）
│       ├── rules.py       #   编码规范
│       └── skills.py      #   技能工作流
├── ui/                    # 所有 PySide6 代码
│   ├── theme.py           # Catppuccin Mocha 暗色主题
│   ├── widgets.py         # 共享组件（StepIndicator 等）
│   ├── pages/             # 向导页面（每页一个文件）
│   │   ├── preset.py      #   预设选择
│   │   ├── agent.py       #   代理选择
│   │   ├── tech_stack.py  #   技术栈选择
│   │   ├── command.py     #   命令选择
│   │   ├── project.py     #   项目详情
│   │   ├── settings.py    #   项目设置
│   │   ├── review.py      #   确认配置
│   │   └── result.py      #   生成结果
│   └── main_window.py     # 主窗口 + 导航逻辑
main.py                    # 启动脚本
data/
├── tech-stacks.json       # 共享数据中心
└── tech-stacks.schema.json # JSON Schema 校验
templates/                 # 模板文件
scripts/
└── check_config_sync.py   # 配置同步检查脚本
tests/                     # 单元测试 (109 条)
```

## 生成的目录结构

### 根目录文件

| 文件 | 类型 | 概要 |
|------|------|------|
| `CLAUDE.md` | 项目记忆 | 每次对话自动注入，包含技术栈、Required Context 引用、Agent Team 使用指南和开发命令。AI 在分析/修改代码前需优先读取其中列出的配置文件 |
| `CLAUDE.local.md` | 个人覆盖 | 用户私有的偏好设置和快捷方式定义，不提交到 git。可覆盖 CLAUDE.md 中的部分规则 |
| `.claudeignore` | 上下文排除 | 排除 `node_modules/`、`.venv/`、`dist/`、`*.log`、`.env` 等目录和文件，防止无关内容进入 AI 上下文窗口 |

### .claude/ — 核心配置

| 文件 | 类型 | 概要 |
|------|------|------|
| `settings.json` | 项目配置 | 运行时自动加载。定义全局默认模型（DeepSeek V4 Pro/Flash、Claude Opus/Sonnet/Haiku）、每个 Agent 的独立模型覆盖、权限白名单（允许的工具）、Bash 命令黑白名单、PostToolUse/Stop 钩子、全局环境变量 |
| `settings.local.json` | 本地覆盖 | 与 settings.json 合并，用于存放 `JWT_SECRET`、`DATABASE_URL` 等敏感值，应加入 `.gitignore` |
| `change-log.md` | 修改记录 | 公共数据池，记录最近 50 次文件修改。所有 Agent 修改前必读，修改后必写，记录格式包含时间戳、修改 Agent、涉及文件、摘要、原因 |
| `decisions.md` | 架构决策 | 架构决策记录（ADR），记录每次架构变更的决策、理由和备选方案。AI 进行架构相关修改前必须先读取。每次架构变更后需追加新条目 |

### .claude/rules/ — 编码规范

AI 编写或修改代码时自动遵循的规则文件。

| 文件 | 概要 |
|------|------|
| `code-style.md` | 命名规范（boolean 加 is/has/should 前缀）、函数不超过 40 行、注释写 WHY 不写 WHAT、行宽 120 字符 |
| `testing.md` | Arrange/Act/Assert 模式、Mock 外部依赖不 Mock 领域逻辑、bug 修复需补充回归测试、确定性且隔离 |
| `api-conventions.md` | REST 端点用复数名词、camelCase JSON 属性、kebab-case URL、错误码 UPPER_SNAKE_CASE、`/api/v1/` 版本前缀 |
| `safety.md` | 修改前检查（读取文件、验证 import）、假设验证（不编造 API）、常见错误检查（空引用、类型不匹配）、变更后验证 |

### .claude/agents/ — 子代理（13 个）

每个 agent 定义独立角色，通过 `@agent名` 调用，受 `tools` 字段限制可用工具。每个 agent 系统提示包含 v2.0 指纹标识，启动时主动声明身份（`已加载 claude-config-generator 预设 X v2.0`），便于验证自定义预设是否生效。

| Agent | 适用场景 |
|-------|---------|
| `architect` | 分析代码库结构、规划重构方案、设计模块边界、评估技术选型、识别架构问题 |
| `code-reviewer` | 审查代码变更、检查安全漏洞（OWASP Top 10）、验证编码规范、PR 合并前检查 |
| `debugger` | 定位 bug 根因、分析错误堆栈、排查运行时异常、追踪竞态条件 |
| `tester` | 编写测试用例、运行测试套件、检查覆盖率、重构后的回归验证 |
| `frontend-developer` | UI 组件实现、前端交互逻辑、状态管理、响应式布局、无障碍访问 |
| `backend-developer` | 后端 API、业务逻辑、数据库交互、认证授权、中间件 |
| `database-specialist` | Schema 设计、迁移脚本、查询优化、索引策略、数据完整性约束 |
| `devops-engineer` | CI/CD 流水线、Docker 容器化、部署脚本、基础设施即代码、监控告警 |
| `ui-ux-designer` | 界面设计优化、组件规范制定、交互体验改善、可访问性合规 |
| `documentation-writer` | API 文档、README、变更日志、迁移指南、新成员入门文档 |
| `project-coordinator` | 需求拆解、多 agent 任务编排、进度跟踪、阻塞点识别 |
| `embedded-developer` | MCU 固件开发、硬件接口实现、RTOS 配置、传感器驱动、低功耗优化 |
| `mobile-developer` | iOS/Android 开发、React Native/Flutter、触控交互、离线同步、推送通知 |
| `cli-tester` | 命令行界面的行为测试和边界情况验证 |

### .claude/commands/ — 斜杠命令

| 命令 | 概要 |
|------|------|
| `/review` | 审查暂存变更：正确性、安全性、性能、边界情况，按严重性分级输出 |
| `/test` | 运行测试套件，分析失败原因，输出测试报告和覆盖率摘要 |
| `/deploy` | 构建 → 部署 → 冒烟测试 → 回滚方案，完整的发布工作流 |

### .claude/skills/ — 技能工作流

| 技能 | 概要 |
|------|------|
| `security-review` | 安全审查技能：检查 OWASP Top 10、敏感数据暴露、依赖漏洞、认证缺陷 |
| `deploy` | 部署技能：构建产物、部署到目标环境、冒烟测试验证、失败时自动回滚 |

## 在 Claude Code 中调用 Agent

生成 `.claude/` 配置后，启动 `claude`，在对话框中即可调用 Agent 和命令。

### 单 Agent 调用

| Agent | 用途 | 常用提示词 |
|-------|------|-----------|
| `@code-reviewer` | 代码审查 | `审查 src/ 目录的代码安全性`<br>`检查本次变更是否有安全漏洞`<br>`验证代码是否符合编码规范` |
| `@architect` | 架构设计 | `分析 src/ 的模块结构并给出优化建议`<br>`设计用户认证模块的架构方案`<br>`评估当前项目的技术债务` |
| `@debugger` | 调试排错 | `排查 src/app.py 偶发崩溃的原因`<br>`分析这段错误堆栈的根因`<br>`定位这个竞态条件的触发条件` |
| `@tester` | 测试 | `为新功能编写测试用例`<br>`运行测试套件并修复失败的用例`<br>`检查 tests/ 的覆盖率缺口` |
| `@frontend-developer` | 前端开发 | `实现用户设置页面的暗色模式切换`<br>`优化列表组件的渲染性能`<br>`修复表单校验的边界情况` |
| `@backend-developer` | 后端开发 | `实现订单模块的 RESTful API`<br>`优化 /api/users 接口的数据库查询`<br>`添加 JWT 认证中间件` |
| `@database-specialist` | 数据库 | `设计订单表的索引方案`<br>`优化这段慢查询`<br>`编写用户表的迁移脚本` |
| `@devops-engineer` | DevOps | `配置 GitHub Actions CI 流水线`<br>`编写 Dockerfile 和 docker-compose`<br>`设置生产环境的监控告警` |
| `@ui-ux-designer` | UI/UX 设计 | `优化设置页面的交互体验`<br>`制定组件的设计规范`<br>`检查页面的无障碍访问合规性` |
| `@documentation-writer` | 文档编写 | `为 src/api/ 目录编写 API 文档`<br>`更新 README 和变更日志`<br>`编写新成员的入门指南` |
| `@embedded-developer` | 嵌入式开发 | `实现传感器驱动接口`<br>`配置 RTOS 任务调度`<br>`优化固件的低功耗策略` |
| `@mobile-developer` | 移动端开发 | `实现推送通知功能`<br>`修复 iOS 端导航栏样式问题`<br>`配置离线数据同步策略` |
| `@cli-tester` | CLI 测试 | `测试命令行参数解析的边界情况`<br>`验证 CLI 工具的错误处理` |

### Agent 团队协作

复杂任务用 `@project-coordinator` 组建团队：

**代码重构：**
```
@project-coordinator 组建团队，重构 src/ 目录。
流程：@architect 分析 → 分步执行 → @code-reviewer 审查 → @tester 测试 → @documentation-writer 更新文档
```

**新功能开发：**
```
@project-coordinator 组建团队，开发文件导出功能。
流程：@architect 设计 → @backend-developer + @frontend-developer 实现 → @code-reviewer 审查 → @tester 测试
```

**团队管理：**
```
@project-coordinator 显示当前团队状态和任务分配
@project-coordinator 创建任务：审查 src/core/ 的安全性，分配给 @code-reviewer
@project-coordinator 检查所有任务的进度，解除阻塞项
@project-coordinator 将任务拆分为子任务并分配给空闲成员
@project-coordinator 用 @architect + @tester 组建最小团队，分析测试覆盖率缺口
```

### 使用斜杠命令

| 命令 | 功能 |
|------|------|
| `/review` | 审查暂存变更（正确性、安全性、性能、边界情况） |
| `/test` | 运行测试套件并分析失败原因 |
| `/deploy` | 构建、部署、冒烟测试、回滚方案 |

## 开发

### 运行

```bash
pip install -r requirements.txt
python main.py
```

### 测试

```bash
python -m pytest tests/ -v
```

109 条测试覆盖全部预设、边界情况和构建函数。

### 配置同步检查

```bash
python scripts/check_config_sync.py --dir <项目目录>
python scripts/check_config_sync.py --dir . --json  # JSON 输出
```

对比已生成的 `.claude/` 配置与当前项目结构，检测：
- Required Context 引用的文件是否存在
- Slash 命令与实际文件是否一致
- Agent 文件是否为占位/存根
- settings.json 结构是否完整

### 构建 exe

```bash
pip install pyinstaller
python -m PyInstaller --onefile --windowed --name claude-config-generator-qt --clean main.py
```

## 环境要求

- Python >= 3.9
- PySide6 >= 6.5.0
- jsonschema >= 4.20.0

## FAQ

**Q: 已有 `.claude/` 目录，运行会覆盖吗？**
默认提示确认，可设置覆盖策略（询问 / 总是覆盖 / 从不覆盖），覆盖时自动备份为 `.bak.<timestamp>`。

**Q: 模板加载失败会怎样？**
模板缺失时自动生成占位文件并在 UI 中显示警告，不会崩溃。

**Q: tech-stacks.json 手动编辑后如何校验？**
启动时自动通过 JSON Schema 校验，格式错误会给出明确提示。

**Q: 生成的文件可以手动修改吗？**
所有文件均为纯文本，可随时编辑。修改后可用 `check_config_sync.py` 检查与项目结构的一致性。

## 许可证

MIT
