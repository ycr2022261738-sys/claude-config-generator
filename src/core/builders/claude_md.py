"""CLAUDE.md content builder."""

from .tech_stack import _get_tech


def build_claude_md(variables: dict) -> str:
    project_name = variables.get("projectName", "my-project")
    project_description = variables.get("projectDescription", "")
    language = variables.get("language", "Python")
    project_type = variables.get("projectType", "library")
    default_model = variables.get("defaultModel", "deepseek-v4-pro")
    agents = variables.get("agents", [])
    commands = variables.get("commands", [])
    preset = variables.get("preset", "")
    tech_stack_key = variables.get("tech_stack_key", "")

    tech = _get_tech(preset, tech_stack_key)
    tech_stack = tech["tech_stack"]
    project_structure = tech["project_structure"]
    build_cmd = tech["build_command"]
    test_cmd = tech["test_command"]
    lint_cmd = tech["lint_command"]
    run_cmd = tech["run_command"]
    node_ver = tech["node_version"]
    pkg_mgr = tech["package_manager"]
    dev_port = tech["dev_port"]

    _VERSION_LABEL = {
        "npm": "Node 版本",
        "yarn": "Node 版本",
        "pnpm": "Node 版本",
        "pip": "Python 版本",
        "poetry": "Python 版本",
        "cargo": "Rust 版本",
        "go mod": "Go 版本",
        "make": "构建工具",
    }
    ver_label = _VERSION_LABEL.get(pkg_mgr, "版本")

    lines = [
        f"# {project_name}",
        "",
        project_description or f"{project_name} 项目",
        "",
        "> 以下项目规则由模板自动生成。",
        "> 如不需要，请删除对应文件或修改配置。",
        "",
        "---",
        "",
        "## Required Context",
        "",
        "在进行任何修改前，必须先读取以下文件：",
        "",
        "- `.claude/change-log.md` — 文件修改记录（公共数据池），了解最近 50 次修改",
        "- `.claude/decisions.md` — 架构决策记录 (ADR)，了解历史架构决策",
        "",
        "修改完成后，必须在 `.claude/change-log.md` 顶部追加一条修改记录。",
        "",
        "进行代码分析、修改或重构时，还应参考：",
        "- `.claude/commands/` — 可用斜杠命令",
        "- `.claude/agents/` — 可用子代理",
        "",
        "如果部分文件不存在，则忽略对应项，不应报错或阻塞流程。",
        "",
        "---",
        "",
        "## Working Principles",
        "",
        "### 基本原则",
        "",
        "1. 优先理解现有代码，再进行修改。",
        "2. 优先最小改动，而不是大范围重构。",
        "3. 优先复用现有模式，而不是重新设计架构。",
        "4. 不假设不存在的 API、模块或依赖。",
        "5. 修改后优先验证测试与质量检查。",
        "6. 保持修改聚焦，不扩大影响范围。",
        "",
        "### 修改约束（硬性规则）",
        "",
        "- **禁止破坏性变更** — 不得引入 breaking change，除非明确要求",
        "- **禁止未请求的大规模重构** — 不要主动重写整个模块",
        "- **保持现有目录结构** — 不新增顶层目录，不移动公共文件",
        "- **避免新增依赖** — 尽量复用现有库，不引入新的第三方包",
        "- **避免引入新模式** — 不要新建与现有风格不一致的架构模式",
        "- 保持代码风格一致",
        "- 保持向后兼容（除非明确要求）",
        "- 非显而易见的决策需说明原因，必要时写入 `.claude/decisions.md`",
        "- Bug 修复优先补充回归测试",
        "- 重构保持最小可验证粒度",
        "",
        "### 质量等级",
        "",
        "当前等级：**standard（标准）**。可选等级：",
        "",
        "- **prototype（原型）**: 无测试要求，允许重构，审查轻度",
        "- **standard（标准）**: 推荐测试，谨慎重构，审查中度",
        "- **strict（严格）**: 强制测试，禁止重构，覆盖率要求，审查深度",
    ]

    if agents:
        lines.extend([
            "",
            "## Agent Team",
            "",
            "复杂任务可采用多 Agent 协作。",
            "",
            "### 默认角色",
            "",
            "- **architect** — 系统架构设计、组件结构、数据流",
            "- **code-reviewer** — 代码质量审查与风险评估",
            "- **debugger** — 系统化诊断和修复 bug",
            "- **tester** — 测试策略、回归验证、边界覆盖",
            "- **project-coordinator** — 任务拆分、进度追踪、多 Agent 编排",
            "",
            "### Team 组建原则",
            "",
            "1. 优先复用 `.claude/agents/` 中已有 Agent。",
            "2. 不主动创建不存在的角色。",
            "3. Team 保持\"最小但有效\" — 避免职责重复。",
            "4. 简单任务优先单 Agent 模式。",
            "5. 缺失能力可提出建议，但不要虚构角色。",
            "",
            "### 推荐协作模式",
            "",
            "**功能开发：** developer → reviewer → tester",
            "",
            "**Bug 修复：** debugger → developer → tester",
            "",
            "**重构：** architect → developer → reviewer → tester",
            "",
            "**复杂分析：** architect → debugger → reviewer",
            "",
            "具体组织方式应根据当前项目已有 Agent 动态决定，而不是固定团队结构。",
            "",
            "### 重构流程",
            "",
            "1. **代码分析** — @architect 分析现有代码结构，识别可优化点",
            "2. **制定计划** — 明确重构范围、目标、风险点",
            "3. **分步执行** — 每步需通过测试，保持最小可验证粒度",
            "4. **代码审查** — @code-reviewer 审查所有变更",
            "5. **测试验证** — @tester 运行全量测试，确保通过率不降",
            "6. **文档更新** — @documentation-writer 更新 ADR 和相关文档",
            "7. **记录决策** — 将重构理由写入 `.claude/decisions.md`",
            "",
            "### 输出建议",
            "",
            "展示 Team 时提供：",
            "- Team 拓扑结构",
            "- Agent 职责分工",
            "- 协作工作流",
            "- 升级/交接路径",
            "- 建议补充的能力（如有）",
            "",
            "### 沟通协议",
            "",
            "- 团队负责人发起沟通并分配工作。",
            "- 成员通过 `SendMessage` 报告结果。",
            "- 使用共享任务列表（TodoWrite）防止重复工作。",
            "- 如被阻塞，立即通知团队负责人。",
        ])

    lines.extend([
        "",
        "---",
        "",
        "## Project Information",
        "",
        "### 技术栈",
        "",
        tech_stack,
        "",
        "### 项目结构",
        "",
        "```",
        project_structure,
        "```",
        "",
        "### 环境",
        "",
        f"- {ver_label}: {node_ver}",
        f"- 包管理器: {pkg_mgr}",
        f"- 端口: {dev_port}",
        "",
        "---",
        "",
        "## Development Commands",
        "",
        f"- 构建: `{build_cmd}`",
        f"- 测试: `{test_cmd}`",
        f"- 检查: `{lint_cmd}`",
        f"- 运行: `{run_cmd}`",
    ])

    if commands:
        lines.extend([
            "",
            "## Slash Commands",
        ])
        for c in commands:
            lines.append(f"- `/{c}`")

    lines.extend([
        "",
        "---",
        "",
        "## Git Commit Rules",
        "",
        "提交时：",
        "",
        "- 不附加 AI Co-Author 信息",
        "- commit message 需描述：修改内容、修改原因、影响范围",
        "- 推荐 3–5 行说明",
        "",
        "---",
        "",
        "*Generated by claude-config-generator*",
    ])

    return "\n".join(lines) + "\n"
