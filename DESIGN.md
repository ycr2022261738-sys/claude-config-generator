# claude-config-generator — 架构设计

## 概述

基于 PySide6 的桌面向导工具，为 Claude Code 项目自动生成 `.claude/` 配置目录。用户选择预设模板、自定义代理/命令/技术栈、确认配置后一键生成完整配置树。全程 8 步向导，Catppuccin Mocha 暗色主题。

---

## 1. 组件树

```
MainWindow (QMainWindow)
├── QHBoxLayout (central widget)
│   ├── StepIndicator (QWidget, 固定宽度 200px)
│   │   └── QVBoxLayout
│   │       ├── StepLabel("预设",        index=0)
│   │       ├── StepLabel("代理",        index=1)
│   │       ├── StepLabel("技术栈",      index=2)
│   │       ├── StepLabel("命令",        index=3)
│   │       ├── StepLabel("项目",        index=4)
│   │       ├── StepLabel("设置",        index=5)
│   │       ├── StepLabel("确认",        index=6)
│   │       └── StepLabel("结果",        index=7)
│   │
│   └── QStackedWidget (内容区域)
│       ├── [0] PresetPage      — 9 个预设卡片，单选
│       ├── [1] AgentPage       — 13 个代理复选框
│       ├── [2] TechStackPage   — 技术栈多选
│       ├── [3] CommandPage     — 命令复选框（3 个命令）
│       ├── [4] ProjectPage     — 项目名称、语言、类型、默认模型
│       ├── [5] SettingsPage    — 钩子开关、覆盖策略、目标目录
│       ├── [6] ReviewPage      — 所有选择的只读摘要
│       └── [7] ResultPage      — 成功文件列表 / 错误信息
```

---

## 2. 数据流

单个 Python 字典（`self.state`）存储在 `MainWindow` 上，随用户推进逐步累积数据：

```python
self.state = {
    "preset": None,               # 预设键
    "project_name": "",           # str
    "language": "python",         # str
    "language_display": "Python",
    "project_type": "",           # str
    "project_type_display": "",
    "default_model": "deepseek-v4-pro",  # str
    "default_model_display": "DeepSeek V4 Pro",
    "agents": [],                 # list[str]
    "agents_display": [],         # list[str]
    "commands": [],               # list[str]
    "commands_display": [],       # list[str]
    "tech_stacks": [],            # list[str]
    "tech_stacks_display": [],    # list[str]
    "custom_tech_stack": "",      # str
    "enable_hooks": True,         # bool
    "overwrite": "ask",           # "ask" | "yes" | "no"
    "overwrite_display": "询问",
    "target_dir": str(Path.cwd()),
}
```

### 流转

1. **PresetPage → MainWindow**: 用户选择预设 → `_go_preset_to_agents()` 从 `PRESET_DISPLAY` 预填代理默认值
2. **AgentPage → TechStackPage**: `state.update(agents_page.get_values())` → 应用技术栈默认值
3. **TechStackPage → CommandPage**: 更新 state → 应用命令默认值
4. **CommandPage → ProjectPage**: 更新 state → 应用项目类型默认值
5. **ProjectPage → SettingsPage**: 更新 state（名称、语言、模型等）
6. **SettingsPage → ReviewPage**: 更新 state，校验（项目名称不能为空），渲染为只读摘要
7. **ReviewPage → ResultPage**: `_generate()` 调用 `generate_config(...)`，展示结果
8. **ResultPage**: 重新开始（回到步骤 0）或退出

每个页面暴露：
- `get_values()` → 返回 dict 合并到 state
- `set_defaults(info)` → 根据预设元数据预填
- `reset()` → 清空到初始状态

---

## 3. 核心层 (`src/core/`)

纯逻辑层，无 Qt 依赖，可独立测试。

### `src/core/data.py`
导入时加载 `data/tech-stacks.json`，通过 `jsonschema` 校验 `data/tech-stacks.schema.json`。导出：
- `PRESET_CONFIGS` — `{key: {name, agents, commands}}`，从 presets 映射
- `AGENT_LABELS` — `{key: "中文 (English)"}`，用于 UI 展示

### `src/core/renderer.py`
模板引擎，支持两种语法：
- `{{VAR}}` — 从 variables 字典中替换变量
- `{{#IF VAR}}...{{/IF}}` — 条件块（仅当 VAR 为真值时渲染）
- `load_template(name, lang)` — 加载模板，`lang="zh"` 时优先尝试 `.zh.md` 变体

### `src/core/generator.py`
`generate_config()` 是唯一入口。协调流程：
1. 如果给定了 preset 且 agents/commands 为空，从 `PRESET_CONFIGS` 解析预设配置
2. 通过 `_get_tech(preset, tech_stack_key)` 解析技术栈信息
3. 在 `<target_dir>/.claude/` 下创建目录树
4. 依次调用每个 builder 函数生成文件内容
5. 返回 `(created_files, warnings)` 元组

参数：`target_dir`、`preset`、`project_name`、`language`、`project_type`、`default_model`、`agents`、`commands`、`enable_hooks`、`overwrite`、`tech_stack_key`、`force`、多个 `include_*` 开关。

### `src/core/builders/` — 内容构建器

每个 builder 是纯函数，生成文件内容，无副作用。

| Builder | 输出 | 说明 |
|---------|------|------|
| `build_claude_md()` | `CLAUDE.md` | 项目记忆：技术栈、Required Context 引用、Agent Team 使用指南、开发命令 |
| `build_settings()` | `settings.json` | 全局模型、每个 Agent 独立模型覆盖、权限白名单、钩子、环境变量 |
| `build_local_settings()` | `settings.local.json` | 个人环境变量覆盖（应加入 .gitignore） |
| `build_claude_local_md()` | `CLAUDE.local.md` | 个人偏好与快捷方式 |
| `build_claude_ignore()` | `.claudeignore` | 上下文排除规则 |
| `build_change_log()` | `change-log.md` | 文件修改记录池（保留最近 50 条） |
| `build_decision_log()` | `decisions.md` | 架构决策记录模板 |
| `build_command_content()` | `commands/*.md` | 斜杠命令定义 |
| `build_rule()` | `rules/*.md` | 编码规范（代码风格、测试、API 规范、安全） |
| `build_skill()` | `skills/*/SKILL.md` | 技能工作流（安全审查、部署） |
| `_get_tech()` | （内部） | 按 preset + key 查找技术栈信息 |

Agent 文件通过模板渲染生成：`load_template("agents/<name>.md", lang="zh")` + `render_template()`。

---

## 4. UI 层 (`src/ui/`)

全部 PySide6 代码，统一 Catppuccin Mocha 暗色主题。

### 页面（8 个文件，每页一个类）

| 页面 | 步骤 | 主要控件 |
|------|------|---------|
| `preset.py` | 0 | 9 个预设卡片 + 复选框，单选 |
| `agent.py` | 1 | 13 个代理复选框，预设预填默认值 |
| `tech_stack.py` | 2 | 技术栈多选 + 自定义输入 |
| `command.py` | 3 | 命令复选框（review/test/deploy） |
| `project.py` | 4 | 名称输入、语言/模型/项目类型下拉框 |
| `settings.py` | 5 | 钩子开关、覆盖策略、目标目录（含浏览按钮） |
| `review.py` | 6 | 只读可滚动摘要 |
| `result.py` | 7 | 成功（绿色 + 文件列表）或错误（红色 + 错误信息） |

### 共享组件
- `theme.py` — Catppuccin Mocha 色板及样式表生成
- `widgets.py` — `StepIndicator`（8 步骤侧边栏）、`_field_label()`、`_page_nav()` 辅助函数
- `main_window.py` — `MainWindow`，状态管理，8 步导航，`_generate()` 桥接到核心层

### 预设元数据

`PRESET_DISPLAY` 合并 `PRESET_CONFIGS`（来自 `tech-stacks.json`）和 UI 元数据（`_PRESET_META`），提供：名称、描述、技术栈摘要、项目类型、代理/命令默认值、钩子默认值、技术栈键。

---

## 5. 数据层 (`data/`)

### `tech-stacks.json`
共享数据中心，包含：
- `presets` — 9 种预设，每种指定代理列表和命令列表
- `agentLabels` — 14 个代理，每个含 `zh`（中文）和 `en`（英文）展示名称
- `techStacks` — 技术栈定义（测试命令、检查命令、构建命令、开发端口、项目结构）
- `commands` — 5 个命令定义（review、test、deploy、lint、migrate）

### `tech-stacks.schema.json`
JSON Schema，启动时校验 `tech-stacks.json`。格式错误时快速失败并给出明确提示。

---

## 6. 模板 (`templates/`)

模板使用 `{{VAR}}` 替换和 `{{#IF}}` 条件语法。中文变体使用 `.zh.md` 后缀。

```
templates/
├── CLAUDE.md.template / CLAUDE.md.zh.template
├── CLAUDE.local.md
├── agents/           # 14 个代理 × 2 种语言（28 个文件）
│   ├── architect.md / architect.zh.md
│   ├── code-reviewer.md / code-reviewer.zh.md
│   └── ...
├── commands/         # 5 个命令 × 2 种语言（10 个文件）
├── skills/           # 2 个技能 × 2 种语言（4 个文件）
├── rules/            # 4 个规则文件
├── decisions.md / decisions.zh.md
└── change-log.zh.md
```

每个 agent 模板包含：
- **Frontmatter** — `name`、`description`、`tools` 字段
- **行内指纹** — v2.0 主动指纹，紧接 frontmatter 之后，对话开始时自动声明身份
- **正文** — 角色定义、原则、工作流程、输出格式
- **页脚指纹** — 被动指纹段，响应"你是谁"类查询

---

## 7. 样式（Catppuccin Mocha）

| 角色 | 色值 | 用途 |
|------|------|------|
| Base | `#1e1e2e` | 窗口背景 |
| Mantle | `#181825` | 侧边栏、卡片 |
| Surface | `#313244` | 输入框、滚动区域 |
| Surface1 | `#45475a` | 边框、分隔线 |
| Text | `#cdd6f4` | 主文字 |
| Subtext | `#a6adc8` | 描述、提示 |
| Blue | `#89b4fa` | 强调色、链接、选中边框 |
| Green | `#a6e3a1` | 成功状态 |
| Yellow | `#f9e2af` | 警告 |
| Red | `#f38ba8` | 错误 |

---

## 8. API 参考

### `generate_config()` — 核心入口

```python
from src.core.generator import generate_config

files, warnings = generate_config(
    target_dir="/path/to/project",
    preset="fullstack",
    project_name="my-app",
    language="typescript",
    project_type="fullstack",
    default_model="deepseek-v4-pro",
    agents=["architect", "code-reviewer", "tester"],
    commands=["review", "test"],
    enable_hooks=True,
    overwrite="ask",           # "ask" | "yes" | "no"
    tech_stack_key="nextjs",
    force=False,
)
# 返回 (["CLAUDE.md", ".claude/settings.json", ...], [])
```

### MainWindow → generate_config 桥接

```python
# src/ui/main_window.py:_generate()
files, warnings = generate_config(
    target_dir=self.state["target_dir"],
    preset=self.current_preset,
    project_name=self.state["project_name"],
    language=self.state["language"],
    project_type=self.state["project_type"],
    default_model=self.state["default_model"],
    agents=self.state["agents"],
    commands=self.state["commands"],
    enable_hooks=self.state["enable_hooks"],
    overwrite=self.state["overwrite"],
    tech_stack_key=...,
    include_claude_md=True,
)
```

---

## 9. 生成输出结构

```
<target_dir>/
├── CLAUDE.md                  # 项目记忆（每次会话自动注入）
├── CLAUDE.local.md            # 个人覆盖（应加入 .gitignore）
├── .claudeignore              # 上下文排除规则
└── .claude/
    ├── settings.json           # 全局 + 每个 Agent 独立模型、权限、钩子、环境变量
    ├── settings.local.json     # 敏感环境变量覆盖（应加入 .gitignore）
    ├── change-log.md           # 文件修改记录池（最近 50 条）
    ├── decisions.md            # 架构决策记录
    ├── agents/                 # 1-13 个代理定义文件
    ├── commands/               # 斜杠命令文件（/review、/test、/deploy）
    ├── rules/                  # 自动应用的编码规则（4 个文件）
    └── skills/                 # 技能工作流（security-review、deploy）
```

---

## 10. 测试架构

`tests/` 目录下 109 条测试，使用 pytest。两个测试模块：

- `test_builders.py` — 独立测试每个 builder 函数：内容输出、中文断言、模型配置、每个 Agent 独立模型覆盖、规则结构、技能结构
- `test_generator.py` — `generate_config()` 集成测试：全部 9 种预设、边界情况（强制覆盖、模板缺失、空项目名）、文件存在性检查、include/exclude 标志
