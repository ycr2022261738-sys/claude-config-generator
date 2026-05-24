"""Content builders for miscellaneous .claude/ files."""


def build_decision_log() -> str:
    return """# 架构决策记录 (ADR)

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
"""


def build_project_boundaries() -> str:
    return """# 项目边界

# 重要：在进行任何修改之前阅读此文件。
# 这些规则约束你如何修改此项目。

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

# 理由：
# 这些边界防止不必要的重构、技术栈漂移和范围蔓延。
# 目标是聚焦于用户的实际需求，而非重新设计系统。
#
# 要修改这些规则，请编辑此文件或将其删除以禁用。
"""


def build_safety_rules() -> str:
    return """# AI 辅助开发安全规则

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
"""


def build_quality_profile(profile: str = "standard") -> str:
    return f"""# 质量配置
#
# 控制 AI 辅助开发的严格程度。
# 选择一项：prototype | standard | strict

profile: {profile}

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
"""


def build_claude_ignore() -> str:
    return """# Claude Code Ignore Rules
# Files matching these patterns will be excluded from context.

node_modules/
.venv/
vendor/
dist/
build/
.next/
out/
target/
coverage/
.nyc_output/
.coverage
htmlcov/
logs/
*.log
tmp/
.tmp/
.cache/
.idea/
.vscode/
*.swp
*.swo
*~
.DS_Store
Thumbs.db
*.min.js
*.min.css
*.map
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
.env
.env.*
*.pem
*.key
credentials.*

# Claude Code personal overrides (gitignored)
CLAUDE.local.md
.claude/settings.local.json
"""


def build_team_guidelines() -> str:
    return """# Agent Team 协作指南

复杂任务可使用多 Agent 协作。

## 默认角色

- **architect** — 系统架构设计、组件结构、数据流
- **debugger** — 系统化诊断和修复 bug
- **tester** — 测试策略、回归验证、边界覆盖
- **reviewer** — 代码质量审查与风险评估

## Team 组建原则

1. 优先复用 `.claude/agents/` 中已有 Agent。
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
- 成员通过 `SendMessage` 报告结果。
- 使用共享任务列表（TodoWrite）防止重复工作。
- 如被阻塞，立即通知团队负责人。
"""


def build_refactor_workflow() -> str:
    return """# 重构工作流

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
"""


def build_claude_local_md() -> str:
    return """# CLAUDE.local.md — Personal Overrides

<!--
  This file is for personal overrides to the shared CLAUDE.md.
  It is gitignored and NOT committed to the repository.
-->

## My Preferences

<!-- Add personal coding preferences below -->

- Prefer verbose variable names
- Add JSDoc comments for public APIs

## My Shortcuts

<!-- Add personal slash commands or aliases -->
"""
