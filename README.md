# claude-config-generator

为 [Claude Code](https://claude.ai/code) 项目自动生成 `.claude/` 配置目录的桌面端工具（Qt/PySide6）。

## 功能

生成 `.claude/` 配置目录，包含：

- **CLAUDE.md** — 项目记忆文件，包含技术栈、编码规范、开发命令和 Agent Teams 使用指南
- **子代理 (agents/)** — 13 种预定义专业代理，通过 `@agent-name` 调用
- **快捷命令 (commands/)** — 3 种预设斜杠命令（`/review`、`/test`、`/deploy`）
- **项目配置 (settings.json + settings.local.json)** — 权限、钩子、模型偏好、环境变量
- **项目增强文件** — 架构决策记录、项目边界约束、安全规则、质量配置、上下文排除规则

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
tests/                     # 单元测试 (110 条)
```

## 生成的目录结构

```
.claude/
├── settings.json              # 项目配置（权限、钩子、模型、环境变量）
├── settings.local.json        # 本地覆盖配置（gitignore）
├── decisions.md               # 架构决策记录 (ADR)
├── project-boundaries.yaml    # 项目修改边界约束
├── safety-rules.md            # 安全规则
├── quality-profile.yaml       # 质量配置 (prototype/standard/strict)
├── team-guidelines.md         # Agent 团队协作指南
├── agents/
│   ├── code-reviewer.md       # 代码审查
│   ├── debugger.md            # 调试排错
│   ├── architect.md           # 架构设计
│   ├── tester.md              # 测试
│   ├── frontend-developer.md  # 前端开发
│   ├── backend-developer.md   # 后端开发
│   ├── ui-ux-designer.md      # UI/UX 设计
│   ├── devops-engineer.md     # DevOps
│   ├── database-specialist.md # 数据库
│   ├── project-coordinator.md # 项目协调
│   ├── documentation-writer.md# 文档编写
│   ├── embedded-developer.md  # 嵌入式开发
│   └── mobile-developer.md    # 移动端开发
├── commands/
│   ├── review.md              # /review
│   ├── test.md                # /test
│   └── deploy.md              # /deploy
├── rules/
│   ├── code-style.md
│   ├── testing.md
│   └── api-conventions.md
└── skills/
    ├── security-review/SKILL.md
    └── deploy/SKILL.md
```

项目根目录下还会生成 `CLAUDE.md`、`CLAUDE.local.md` 和 `.claudeignore`。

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

110 条测试覆盖全部预设、边界情况和构建函数。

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
