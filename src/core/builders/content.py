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
