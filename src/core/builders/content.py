"""Content builders for miscellaneous .claude/ files."""


def build_decision_log() -> str:
    return """# 架构决策记录 (ADR)

本文件记录项目的关键架构决策，供 AI 和新成员理解设计意图。

## 使用方式

- 每次做出影响系统架构的决策时，在顶部新增一条记录
- AI 在进行架构相关修改前，必须先阅读此文件了解历史决策
- 每条记录包含：编号、状态、日期、决策内容、理由、备选方案

---

## ADR-001 — 项目初始化

- **状态**: 已接受
- **日期**: 项目创建日

**决策**: 使用当前技术栈

**理由**: 满足项目需求

**备选方案**: 无

---

*在此上方添加新决策。格式参考 ADR-001。*
"""


def build_change_log() -> str:
    return """# 文件修改记录

本文件记录最近的文件修改历史，作为公共数据池供所有 Agent 参考。

## 使用规则

- **修改前必读** — 任何 Agent 在修改文件前，必须先读取本文件了解最近的修改
- **修改后必写** — 每次文件修改完成后，必须在顶部追加一条新记录
- **仅保留最近 50 条** — 超过 50 条时，删除最旧的记录
- **记录格式**: 序号、时间戳、修改 Agent、涉及文件、修改摘要、修改原因

---

*暂无修改记录。每次文件修改后在此处追加。*
"""


def build_claude_ignore() -> str:
    return """# Claude Code 上下文排除规则
# 匹配这些模式的文件将不会进入 AI 上下文窗口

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

# 个人覆盖文件（gitignore）
CLAUDE.local.md
.claude/settings.local.json
"""


def build_claude_local_md() -> str:
    return """# CLAUDE.local.md — 个人覆盖配置

<!--
  此文件用于覆盖共享的 CLAUDE.md。
  它被 gitignore 忽略，不会提交到仓库。
-->

## 我的偏好

<!-- 在此添加个人编码偏好 -->

- 偏好详细的变量名
- 为公开 API 添加文档注释

## 我的快捷方式

<!-- 在此添加个人快捷命令或别名 -->
"""
