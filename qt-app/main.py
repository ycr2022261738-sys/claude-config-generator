"""
Claude Config Generator — Qt Desktop Wizard

A PySide6 GUI application for generating Claude Code project configurations.
Walks the user through preset selection, configuration, review, and generation.
"""

import os
import sys
from pathlib import Path

# Ensure Qt DLLs can be found before importing PySide6
def _setup_qt_dll_path():
    import importlib.util
    spec = importlib.util.find_spec("PySide6")
    if spec and spec.submodule_search_locations:
        for loc in spec.submodule_search_locations:
            if os.path.isdir(loc):
                os.add_dll_directory(loc)

_setup_qt_dll_path()

from PySide6.QtCore import Qt
from PySide6.QtGui import QColor, QFont, QPalette
from PySide6.QtWidgets import (
    QApplication,
    QCheckBox,
    QComboBox,
    QFileDialog,
    QGroupBox,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QMainWindow,
    QMessageBox,
    QPushButton,
    QScrollArea,
    QSizePolicy,
    QStackedWidget,
    QTextEdit,
    QVBoxLayout,
    QWidget,
)

from generator import PRESET_CONFIGS, generate_config, backup_directory


STYLE = """
/* === Catppuccin Mocha Dark Theme === */
QWidget {
    background-color: #1e1e2e;
    color: #cdd6f4;
    font-family: "Segoe UI";
}

QGroupBox {
    background-color: #181825;
    border: 1px solid #313244;
    border-radius: 8px;
    margin-top: 16px;
    padding: 16px 12px 12px;
    font-size: 13px;
    font-weight: 600;
    color: #cdd6f4;
}
QGroupBox::title {
    subcontrol-origin: margin;
    subcontrol-position: top left;
    padding: 2px 8px;
    background-color: #181825;
    color: #89b4fa;
}

QPushButton {
    background-color: #313244;
    border: 1px solid #45475a;
    border-radius: 6px;
    padding: 8px 20px;
    font-size: 13px;
    font-weight: 600;
    min-height: 20px;
    color: #cdd6f4;
}
QPushButton:hover {
    border-color: #89b4fa;
    background-color: #45475a;
}
QPushButton:pressed {
    background-color: #585b70;
}
QPushButton:disabled {
    background-color: #313244;
    color: #6c7086;
    border-color: #45475a;
}

#primaryBtn {
    background-color: #89b4fa;
    color: #ffffff;
    border: 2px solid #89b4fa;
    font-weight: 700;
    padding: 10px 28px;
    font-size: 14px;
}
#primaryBtn:hover {
    background-color: #74c7ec;
    border-color: #74c7ec;
}
#primaryBtn:disabled {
    background-color: #45475a;
    color: #6c7086;
    border-color: #45475a;
}

#secondaryBtn {
    background-color: #313244;
    color: #cdd6f4;
    border: 1px solid #45475a;
}
#secondaryBtn:hover {
    background-color: #45475a;
    border-color: #585b70;
}

#presetBtn {
    background-color: #181825;
    border: 2px solid #45475a;
    border-radius: 10px;
    padding: 18px 16px;
    text-align: left;
    font-size: 14px;
    color: #cdd6f4;
}
#presetBtn:hover {
    border-color: #585b70;
}
#presetBtn[selected="true"] {
    background-color: #1e1e2e;
    border: 2px solid #89b4fa;
}
#presetName {
    font-size: 15px;
    font-weight: 700;
    color: #cdd6f4;
}
#presetDesc {
    font-size: 12px;
    color: #a6adc8;
}
#presetTech {
    font-size: 11px;
    color: #89b4fa;
}

#stepIndicator {
    background-color: #181825;
    border-right: 1px solid #313244;
}

#titleLabel {
    font-size: 22px;
    font-weight: 700;
    color: #cdd6f4;
}

#subtitleLabel {
    font-size: 13px;
    color: #a6adc8;
}

QLineEdit, QComboBox {
    background-color: #313244;
    border: 1px solid #45475a;
    border-radius: 6px;
    padding: 8px 12px;
    font-size: 13px;
    color: #cdd6f4;
    min-height: 20px;
}
QLineEdit:focus, QComboBox:focus {
    border-color: #89b4fa;
}
QComboBox::drop-down {
    border: none;
    padding-right: 8px;
}
QComboBox QAbstractItemView {
    background-color: #313244;
    border: 1px solid #45475a;
    border-radius: 4px;
    selection-background-color: #45475a;
    selection-color: #89b4fa;
    color: #cdd6f4;
    outline: none;
}

QCheckBox {
    spacing: 8px;
    font-size: 13px;
    color: #cdd6f4;
}
QCheckBox::indicator {
    width: 18px;
    height: 18px;
    border: 2px solid #585b70;
    border-radius: 4px;
    background-color: #313244;
}
QCheckBox::indicator:checked {
    background-color: #89b4fa;
    border-color: #89b4fa;
}
QCheckBox::indicator:hover {
    border-color: #89b4fa;
}

QScrollArea {
    border: none;
    background-color: transparent;
}
QScrollBar:vertical {
    background-color: #181825;
    width: 8px;
    border-radius: 4px;
}
QScrollBar::handle:vertical {
    background-color: #45475a;
    border-radius: 4px;
    min-height: 30px;
}
QScrollBar::handle:vertical:hover {
    background-color: #585b70;
}
QScrollBar::add-line:vertical, QScrollBar::sub-line:vertical {
    height: 0;
}
"""

PRESET_DISPLAY = {
    "fullstack": {
        "name": "Fullstack",
        "description": "全栈 Web 应用（9 个代理，3 个命令）",
        "tech_stack": "React 18+, TypeScript, Node.js, Express",
        "project_type": "fullstack",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "frontend-developer", "backend-developer", "ui-ux-designer",
            "devops-engineer", "database-specialist",
        ],
        "commands": ["review", "test", "deploy"],
        "enable_hooks": True,
        "tech_stack_key": "react-node",
    },
    "backend": {
        "name": "Backend",
        "description": "后端 API 服务（6 个代理，3 个命令）",
        "tech_stack": "Python 3.11+, FastAPI, SQLAlchemy",
        "project_type": "backend",
        "agents": [
            "code-reviewer", "debugger", "architect",
            "backend-developer", "database-specialist", "devops-engineer",
        ],
        "commands": ["review", "test", "deploy"],
        "enable_hooks": True,
        "tech_stack_key": "python-fastapi",
    },
    "cli": {
        "name": "CLI",
        "description": "命令行工具（3 个代理，2 个命令）",
        "tech_stack": "Node.js, Commander, Inquirer",
        "project_type": "cli",
        "agents": ["code-reviewer", "debugger", "tester"],
        "commands": ["review", "test"],
        "enable_hooks": False,
        "tech_stack_key": "other",
    },
    "frontend": {
        "name": "Frontend",
        "description": "纯前端开发（7 个代理，3 个命令）",
        "tech_stack": "Next.js 14+, React 18+, TypeScript",
        "project_type": "frontend",
        "agents": [
            "frontend-developer", "ui-ux-designer", "code-reviewer",
            "debugger", "tester", "project-coordinator", "documentation-writer",
        ],
        "commands": ["review", "test", "deploy"],
        "enable_hooks": True,
        "tech_stack_key": "nextjs",
    },
    "embedded": {
        "name": "Embedded",
        "description": "嵌入式/IoT 开发（7 个代理，2 个命令）",
        "tech_stack": "C11/C17, ARM GCC, FreeRTOS",
        "project_type": "embedded",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "embedded-developer", "devops-engineer", "documentation-writer",
        ],
        "commands": ["review", "test"],
        "enable_hooks": False,
        "tech_stack_key": "c-embedded",
    },
    "mobile": {
        "name": "Mobile",
        "description": "移动端 App 开发（7 个代理，3 个命令）",
        "tech_stack": "React Native, Expo, TypeScript",
        "project_type": "mobile",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "mobile-developer", "ui-ux-designer", "project-coordinator",
        ],
        "commands": ["review", "test", "deploy"],
        "enable_hooks": True,
        "tech_stack_key": "flutter",
    },
    "refactor": {
        "name": "Refactor",
        "description": "代码重构（6 个代理，2 个命令）",
        "tech_stack": "使用项目现有技术栈",
        "project_type": "refactor",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "project-coordinator", "documentation-writer",
        ],
        "commands": ["review", "test"],
        "enable_hooks": False,
        "tech_stack_key": "other",
    },
    "all": {
        "name": "All",
        "description": "一键全部代理（13 个代理，3 个命令）",
        "tech_stack": "React 18+, TypeScript, Node.js, Express",
        "project_type": "all",
        "agents": [
            "code-reviewer", "debugger", "architect", "tester",
            "frontend-developer", "backend-developer", "ui-ux-designer",
            "devops-engineer", "database-specialist",
            "project-coordinator", "documentation-writer",
            "embedded-developer", "mobile-developer",
        ],
        "commands": ["review", "test", "deploy"],
        "enable_hooks": True,
        "tech_stack_key": "react-node",
    },
    "custom": {
        "name": "Custom",
        "description": "自定义逐个选择代理及技术栈",
        "tech_stack": "自由选择所有配置项",
        "project_type": "",
        "agents": [],
        "commands": [],
        "enable_hooks": True,
        "tech_stack_key": "",
    },
}

LANGUAGE_MAP = {
    "JavaScript": "javascript",
    "TypeScript": "typescript",
    "Python": "python",
    "Go": "go",
    "Rust": "rust",
    "Other": "other",
}

MODEL_MAP = {
    "Sonnet 4.6": "claude-sonnet-4-6",
    "Opus 4.7": "claude-opus-4-7",
    "Haiku 4.5": "claude-haiku-4-5",
}

PROJECT_TYPE_MAP = {
    "Fullstack": "fullstack",
    "Backend": "backend",
    "CLI": "cli",
    "Frontend": "frontend",
    "Embedded": "embedded",
    "Mobile": "mobile",
    "Refactor": "refactor",
    "All": "all",
}

OVERWRITE_MAP = {
    "询问": "ask",
    "总是覆盖": "yes",
    "从不覆盖": "no",
}

TECH_STACK_OPTIONS = {
    "react-node": {"name": "React + Node.js", "desc": "React 18+ 前端 + Express/Node.js 后端"},
    "vue-node": {"name": "Vue + Node.js", "desc": "Vue 3 前端 + Express/Node.js 后端"},
    "nextjs": {"name": "Next.js", "desc": "Next.js 全栈框架，React 服务端渲染"},
    "python-fastapi": {"name": "Python FastAPI", "desc": "Python 3.11+ FastAPI 后端"},
    "python-django": {"name": "Python Django", "desc": "Django 全栈 Web 框架"},
    "go-gin": {"name": "Go + Gin", "desc": "Go 语言 Gin 框架后端"},
    "rust-actix": {"name": "Rust + Actix", "desc": "Rust Actix Web 框架"},
    "flutter": {"name": "Flutter", "desc": "Dart + Flutter 跨平台移动端"},
    "electron": {"name": "Electron", "desc": "Electron 桌面应用"},
    "c-embedded": {"name": "C/C++ 嵌入式", "desc": "C/C++ 嵌入式/IoT 开发"},
    "other": {"name": "其他", "desc": "自定义技术栈，手动输入"},
}

AGENT_LABELS = {
    "code-reviewer": "代码审查 (Code Reviewer)",
    "debugger": "调试排错 (Debugger)",
    "architect": "架构设计 (Architect)",
    "tester": "测试 (Tester)",
    "frontend-developer": "前端开发 (Frontend Dev)",
    "backend-developer": "后端开发 (Backend Dev)",
    "ui-ux-designer": "UI/UX 设计 (UI/UX Designer)",
    "devops-engineer": "DevOps 工程师 (DevOps Engineer)",
    "database-specialist": "数据库专家 (Database Specialist)",
    "project-coordinator": "项目协调 (Project Coordinator)",
    "documentation-writer": "文档编写 (Documentation Writer)",
    "embedded-developer": "嵌入式开发 (Embedded Dev)",
    "mobile-developer": "移动端开发 (Mobile Dev)",
}

CMD_LABELS = {
    "review": "Review",
    "test": "Test",
    "deploy": "Deploy",
}


# ── helper ────────────────────────────────────────────────────────────

def _field_label(text):
    lbl = QLabel(text)
    lbl.setStyleSheet("font-size: 13px; font-weight: 600; color: #cdd6f4;")
    return lbl


def _page_nav(back_text="← Back", next_text="Next →"):
    """Return (nav_layout, back_btn, next_btn) for a wizard page."""
    nav = QHBoxLayout()
    back_btn = QPushButton(back_text)
    back_btn.setObjectName("secondaryBtn")
    nav.addWidget(back_btn)
    nav.addStretch()
    next_btn = QPushButton(next_text)
    next_btn.setObjectName("primaryBtn")
    nav.addWidget(next_btn)
    return nav, back_btn, next_btn


# ── Step Indicator ────────────────────────────────────────────────────

class StepIndicator(QWidget):
    """Left sidebar showing wizard steps with current-step highlighting."""

    def __init__(self, parent=None):
        super().__init__(parent)
        self.setFixedWidth(220)
        self.setObjectName("stepIndicator")

        layout = QVBoxLayout(self)
        layout.setContentsMargins(24, 40, 24, 40)
        layout.setSpacing(8)

        heading = QLabel("Claude Config\n生成器")
        heading.setObjectName("titleLabel")
        heading.setStyleSheet(
            "font-size: 16px; font-weight: 700; color: #89b4fa; padding-bottom: 12px;"
        )
        layout.addWidget(heading)
        layout.addSpacing(16)

        self.step_labels = []
        steps = ["预设", "代理", "技术栈", "命令", "项目", "设置", "确认", "结果"]

        for i, step in enumerate(steps):
            container = QWidget()
            container.setFixedHeight(48)
            row = QHBoxLayout(container)
            row.setContentsMargins(0, 0, 0, 0)
            row.setSpacing(12)

            num = QLabel(f"{i + 1:02d}")
            num.setFixedWidth(36)
            num.setAlignment(Qt.AlignCenter | Qt.AlignVCenter)
            num.setStyleSheet("font-size: 11px; font-weight: 700; color: #585b70; letter-spacing: 1px;")

            label = QLabel(step)
            label.setStyleSheet("font-size: 13px; font-weight: 500; color: #585b70;")

            row.addWidget(num)
            row.addWidget(label)
            row.addStretch()
            layout.addWidget(container)
            self.step_labels.append((num, label))

        layout.addStretch()
        self.set_current(0)

    def set_current(self, index):
        """Highlight the active step, mark completed steps green, dim future ones."""
        for i, (num, label) in enumerate(self.step_labels):
            if i == index:
                num.setStyleSheet("font-size: 11px; font-weight: 700; color: #89b4fa; letter-spacing: 1px;")
                label.setStyleSheet("font-size: 13px; font-weight: 600; color: #89b4fa;")
            elif i < index:
                num.setStyleSheet("font-size: 11px; font-weight: 700; color: #a6e3a1; letter-spacing: 1px;")
                label.setStyleSheet("font-size: 13px; font-weight: 500; color: #a6adc8;")
            else:
                num.setStyleSheet("font-size: 11px; font-weight: 700; color: #585b70; letter-spacing: 1px;")
                label.setStyleSheet("font-size: 13px; font-weight: 500; color: #585b70;")


# ── Page 0: Preset ────────────────────────────────────────────────────

class _PresetCard(QWidget):
    """Clickable preset card with separate QLabels for name, description, tech stack."""

    def __init__(self, key, info, parent=None):
        super().__init__(parent)
        self.key = key
        self._selected = False
        # Simple signal: card.clicked.connect(fn)
        self.clicked = type("_Sig", (), {
            "__init__": lambda s: setattr(s, "_cbs", []),
            "connect": lambda s, fn: s._cbs.append(fn),
            "emit": lambda s: [fn() for fn in s._cbs],
        })()

        self.setObjectName("presetBtn")
        self.setCursor(Qt.PointingHandCursor)
        self.setMinimumHeight(95)
        self.setSizePolicy(QSizePolicy.Expanding, QSizePolicy.Fixed)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(18, 14, 18, 14)
        layout.setSpacing(4)

        self._name_label = QLabel(info["name"])
        self._name_label.setStyleSheet(
            "font-family: 'Segoe UI'; font-size: 15px; font-weight: 700;"
            " color: #cdd6f4; background: transparent; border: none;"
        )

        self._desc_label = QLabel(info.get("description", ""))
        self._desc_label.setStyleSheet(
            "font-family: 'Segoe UI'; font-size: 12px; font-weight: 400;"
            " color: #a6adc8; background: transparent; border: none;"
        )

        self._tech_label = QLabel(info.get("tech_stack", ""))
        self._tech_label.setStyleSheet(
            "font-family: 'Segoe UI'; font-size: 11px; font-weight: 400;"
            " color: #89b4fa; background: transparent; border: none;"
        )

        layout.addWidget(self._name_label)
        layout.addWidget(self._desc_label)
        layout.addWidget(self._tech_label)
        self._update_style()

    def mousePressEvent(self, event):
        if event.button() == Qt.LeftButton:
            self.clicked.emit()
        super().mousePressEvent(event)

    def set_selected(self, selected: bool):
        self._selected = selected
        self._update_style()

    def _update_style(self):
        if self._selected:
            self.setStyleSheet(
                "#presetBtn { background-color: #1e1e2e; border: 2px solid #89b4fa;"
                " border-radius: 10px; }"
            )
        else:
            self.setStyleSheet(
                "#presetBtn { background-color: #181825; border: 2px solid #45475a;"
                " border-radius: 10px; }"
            )


class PresetPage(QWidget):
    """Step 0: Select a project preset from card-style buttons."""

    def __init__(self, parent=None):
        super().__init__(parent)
        self.selected = None

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        title = QLabel("选择预设模板")
        title.setObjectName("titleLabel")
        layout.addWidget(title)

        subtitle = QLabel("选择一个项目模板以快速开始，每种模板预设了不同的代理和命令组合")
        subtitle.setObjectName("subtitleLabel")
        layout.addWidget(subtitle)
        layout.addSpacing(8)

        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setHorizontalScrollBarPolicy(Qt.ScrollBarAlwaysOff)
        scroll.setStyleSheet("QScrollArea { border: none; background: transparent; }")

        scroll_content = QWidget()
        scroll_layout = QVBoxLayout(scroll_content)
        scroll_layout.setContentsMargins(0, 0, 0, 0)
        scroll_layout.setSpacing(10)

        self.preset_buttons = {}
        for key, info in PRESET_DISPLAY.items():
            card = _PresetCard(key, info)
            card.clicked.connect(lambda k=key: self._select(k))
            scroll_layout.addWidget(card)
            self.preset_buttons[key] = card

        scroll_layout.addStretch()
        scroll.setWidget(scroll_content)
        layout.addWidget(scroll, 1)

        nav = QHBoxLayout()
        nav.addStretch()
        self.next_btn = QPushButton("下一步: 代理 →")
        self.next_btn.setObjectName("primaryBtn")
        self.next_btn.setCursor(Qt.PointingHandCursor)
        self.next_btn.setEnabled(False)
        nav.addWidget(self.next_btn)
        layout.addLayout(nav)

    def _select(self, key):
        self.selected = key
        for k, card in self.preset_buttons.items():
            card.set_selected(k == key)
        self.next_btn.setEnabled(True)


# ── Page 1: Agents ────────────────────────────────────────────────────

class AgentPage(QWidget):
    """Step 1: Select sub-agents (13 options, 2-column layout)."""

    AGENT_ORDER = [
        "code-reviewer", "debugger", "architect", "tester",
        "frontend-developer", "backend-developer", "ui-ux-designer",
        "devops-engineer", "database-specialist",
        "project-coordinator", "documentation-writer",
        "embedded-developer", "mobile-developer",
    ]

    def __init__(self, parent=None):
        super().__init__(parent)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        layout.addWidget(QLabel("配置子代理", objectName="titleLabel"))
        layout.addWidget(QLabel("选择需要的子代理，可添加自定义代理", objectName="subtitleLabel"))
        layout.addSpacing(16)

        group = QGroupBox("Sub-Agents")
        group_layout = QVBoxLayout(group)
        group_layout.setSpacing(6)

        grid = QHBoxLayout()
        grid.setSpacing(24)
        left_col = QVBoxLayout()
        right_col = QVBoxLayout()
        left_col.setSpacing(6)
        right_col.setSpacing(6)

        self.agent_checkboxes = {}
        mid = (len(self.AGENT_ORDER) + 1) // 2
        for i, key in enumerate(self.AGENT_ORDER):
            cb = QCheckBox(AGENT_LABELS.get(key, key))
            cb.setChecked(True)
            self.agent_checkboxes[key] = cb
            if i < mid:
                left_col.addWidget(cb)
            else:
                right_col.addWidget(cb)

        grid.addLayout(left_col)
        grid.addLayout(right_col)
        group_layout.addLayout(grid)

        self.custom_agents = QLineEdit()
        self.custom_agents.setPlaceholderText("自定义代理（逗号分隔，如 security-auditor, docs-writer）")
        group_layout.addWidget(self.custom_agents)
        layout.addWidget(group)

        layout.addStretch()

        nav, self.back_btn, self.next_btn = _page_nav("← 返回", "下一步: 技术栈 →")
        layout.addLayout(nav)

    def get_values(self):
        agents = [k for k, cb in self.agent_checkboxes.items() if cb.isChecked()]
        custom = [a.strip() for a in self.custom_agents.text().split(",") if a.strip()]
        all_agents = agents + [a for a in custom if a not in agents]
        return {
            "agents": all_agents,
            "agents_display": [AGENT_LABELS.get(k, k) for k in all_agents],
        }

    def set_defaults(self, agents):
        for key, cb in self.agent_checkboxes.items():
            cb.setChecked(key in agents)
        self.custom_agents.clear()

    def reset(self):
        for cb in self.agent_checkboxes.values():
            cb.setChecked(True)
        self.custom_agents.clear()


# ── Page 2: Tech Stack ──────────────────────────────────────────────

class TechStackPage(QWidget):
    """Step 2: Select technology stacks via checkboxes."""

    def __init__(self, parent=None):
        super().__init__(parent)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        layout.addWidget(QLabel("选择技术栈", objectName="titleLabel"))
        layout.addWidget(QLabel("勾选项目使用的技术栈，可多选，也可手动输入自定义技术栈", objectName="subtitleLabel"))
        layout.addSpacing(16)

        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setHorizontalScrollBarPolicy(Qt.ScrollBarAlwaysOff)
        scroll.setStyleSheet("QScrollArea { border: none; background: transparent; }")

        scroll_content = QWidget()
        scroll_layout = QVBoxLayout(scroll_content)
        scroll_layout.setContentsMargins(0, 0, 0, 0)
        scroll_layout.setSpacing(6)

        self.tech_checkboxes = {}
        for key, info in TECH_STACK_OPTIONS.items():
            row = QWidget()
            row.setStyleSheet("background-color: #181825; border-radius: 6px;")
            row.setMinimumHeight(44)
            rl = QHBoxLayout(row)
            rl.setContentsMargins(14, 8, 14, 8)
            rl.setSpacing(10)

            cb = QCheckBox(info["name"])
            cb.setChecked(False)
            rl.addWidget(cb)

            desc = QLabel(info.get("desc", ""))
            desc.setStyleSheet(
                "font-size: 12px; color: #a6adc8; background: transparent; border: none;"
            )
            rl.addWidget(desc, 1)

            scroll_layout.addWidget(row)
            self.tech_checkboxes[key] = cb

        scroll_layout.addStretch()
        scroll.setWidget(scroll_content)
        layout.addWidget(scroll, 1)

        layout.addWidget(_field_label("自定义技术栈"))
        self.custom_tech = QLineEdit()
        self.custom_tech.setPlaceholderText("如需添加其他技术栈，请在此输入（逗号分隔）")
        layout.addWidget(self.custom_tech)

        nav, self.back_btn, self.next_btn = _page_nav("← 返回", "下一步: 命令 →")
        layout.addLayout(nav)

    def get_values(self):
        selected = [k for k, cb in self.tech_checkboxes.items() if cb.isChecked()]
        display = [TECH_STACK_OPTIONS[k]["name"] for k in selected]
        custom = [t.strip() for t in self.custom_tech.text().split(",") if t.strip()]
        if custom:
            display.extend(custom)
        return {
            "tech_stacks": selected,
            "tech_stacks_display": display,
            "custom_tech_stack": ", ".join(custom),
        }

    def set_defaults(self, tech_stack_key):
        for key, cb in self.tech_checkboxes.items():
            cb.setChecked(False)
        if tech_stack_key and tech_stack_key in self.tech_checkboxes:
            self.tech_checkboxes[tech_stack_key].setChecked(True)
        self.custom_tech.clear()

    def reset(self):
        for cb in self.tech_checkboxes.values():
            cb.setChecked(False)
        self.custom_tech.clear()


# ── Page 3: Commands ──────────────────────────────────────────────────

class CommandPage(QWidget):
    """Step 3: Select slash commands with optional custom entries."""

    def __init__(self, parent=None):
        super().__init__(parent)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        layout.addWidget(QLabel("配置命令", objectName="titleLabel"))
        layout.addWidget(QLabel("选择需要的 Slash 命令，可添加自定义命令", objectName="subtitleLabel"))
        layout.addSpacing(16)

        group = QGroupBox("Slash Commands")
        group_layout = QVBoxLayout(group)
        group_layout.setSpacing(8)
        self.command_checkboxes = {}
        for key, text in [
            ("review", "Review — run code review"),
            ("test", "Test — run tests"),
            ("deploy", "Deploy — run deployment"),
        ]:
            cb = QCheckBox(text)
            cb.setChecked(key != "deploy")
            group_layout.addWidget(cb)
            self.command_checkboxes[key] = cb
        self.custom_commands = QLineEdit()
        self.custom_commands.setPlaceholderText("自定义命令（逗号分隔，如 lint, build, migrate）")
        group_layout.addWidget(self.custom_commands)
        layout.addWidget(group)

        layout.addStretch()

        nav, self.back_btn, self.next_btn = _page_nav("← 返回", "下一步: 项目 →")
        layout.addLayout(nav)

    def get_values(self):
        commands = [k for k, cb in self.command_checkboxes.items() if cb.isChecked()]
        custom = [c.strip() for c in self.custom_commands.text().split(",") if c.strip()]
        all_commands = commands + [c for c in custom if c not in commands]
        return {
            "commands": all_commands,
            "commands_display": [CMD_LABELS.get(k, k) for k in all_commands],
        }

    def set_defaults(self, commands):
        for key, cb in self.command_checkboxes.items():
            cb.setChecked(key in commands)
        self.custom_commands.clear()

    def reset(self):
        for key, cb in self.command_checkboxes.items():
            cb.setChecked(key != "deploy")
        self.custom_commands.clear()


# ── Page 3: Project ───────────────────────────────────────────────────

class ProjectPage(QWidget):
    """Step 4: Project metadata and tech stack."""

    def __init__(self, parent=None):
        super().__init__(parent)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        layout.addWidget(QLabel("项目详情", objectName="titleLabel"))
        layout.addWidget(QLabel("设置项目元数据和技术栈", objectName="subtitleLabel"))
        layout.addSpacing(16)

        layout.addWidget(_field_label("项目名称"))
        self.project_name = QLineEdit()
        self.project_name.setText(Path.cwd().name)
        layout.addWidget(self.project_name)

        layout.addWidget(_field_label("主要语言"))
        self.language = QComboBox()
        self.language.addItems(list(LANGUAGE_MAP.keys()))
        self.language.setCurrentText("JavaScript")
        layout.addWidget(self.language)

        layout.addWidget(_field_label("项目类型"))
        self.project_type = QComboBox()
        self.project_type.addItems(list(PROJECT_TYPE_MAP.keys()))
        layout.addWidget(self.project_type)

        layout.addWidget(_field_label("默认 Claude 模型"))
        self.default_model = QComboBox()
        self.default_model.addItems(list(MODEL_MAP.keys()))
        self.default_model.setCurrentText("Sonnet 4.6")
        layout.addWidget(self.default_model)

        layout.addStretch()

        nav, self.back_btn, self.next_btn = _page_nav("← 返回", "下一步: 设置 →")
        layout.addLayout(nav)

    def get_values(self):
        return {
            "project_name": self.project_name.text().strip(),
            "language": LANGUAGE_MAP[self.language.currentText()],
            "language_display": self.language.currentText(),
            "project_type": PROJECT_TYPE_MAP[self.project_type.currentText()],
            "project_type_display": self.project_type.currentText(),
            "default_model": MODEL_MAP[self.default_model.currentText()],
            "default_model_display": self.default_model.currentText(),
        }

    def set_defaults(self, project_type):
        display = next(
            (k for k, v in PROJECT_TYPE_MAP.items() if v == project_type),
            "Fullstack",
        )
        idx = self.project_type.findText(display)
        if idx >= 0:
            self.project_type.setCurrentIndex(idx)

    def reset(self):
        self.project_name.setText(Path.cwd().name)
        self.language.setCurrentText("JavaScript")
        self.project_type.setCurrentIndex(0)
        self.default_model.setCurrentText("Sonnet 4.6")


# ── Page 4: Settings ──────────────────────────────────────────────────

class SettingsPage(QWidget):
    """Step 5: Hooks, overwrite strategy, and target directory."""

    def __init__(self, parent=None):
        super().__init__(parent)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        layout.addWidget(QLabel("项目设置", objectName="titleLabel"))
        layout.addWidget(QLabel("配置 Hooks、覆盖策略和目标目录", objectName="subtitleLabel"))
        layout.addSpacing(16)

        self.enable_hooks = QCheckBox("启用 Hooks（提交时 lint 和 test）")
        self.enable_hooks.setChecked(True)
        layout.addWidget(self.enable_hooks)

        layout.addWidget(_field_label("覆盖策略"))
        self.overwrite = QComboBox()
        self.overwrite.addItems(list(OVERWRITE_MAP.keys()))
        self.overwrite.setCurrentText("询问")
        layout.addWidget(self.overwrite)

        layout.addWidget(_field_label("目标目录"))
        dir_row = QHBoxLayout()
        self.target_dir = QLineEdit()
        self.target_dir.setText(str(Path.cwd().resolve()))
        dir_row.addWidget(self.target_dir)
        browse_btn = QPushButton("浏览")
        browse_btn.setObjectName("secondaryBtn")
        browse_btn.setCursor(Qt.PointingHandCursor)
        browse_btn.clicked.connect(self._browse)
        browse_btn.setFixedWidth(100)
        dir_row.addWidget(browse_btn)
        layout.addLayout(dir_row)

        layout.addStretch()

        nav, self.back_btn, self.next_btn = _page_nav("← 返回", "下一步: 确认 →")
        layout.addLayout(nav)

    def _browse(self):
        d = QFileDialog.getExistingDirectory(self, "Select Project Directory")
        if d:
            self.target_dir.setText(d)

    def get_values(self):
        return {
            "enable_hooks": self.enable_hooks.isChecked(),
            "overwrite": OVERWRITE_MAP[self.overwrite.currentText()],
            "overwrite_display": self.overwrite.currentText(),
            "target_dir": self.target_dir.text().strip(),
        }

    def set_defaults(self, enable_hooks):
        self.enable_hooks.setChecked(enable_hooks)

    def reset(self):
        self.enable_hooks.setChecked(True)
        self.overwrite.setCurrentText("询问")
        self.target_dir.setText(str(Path.cwd().resolve()))


# ── Page 5: Review ────────────────────────────────────────────────────

class ReviewPage(QWidget):
    """Step 6: Review all configuration selections before generating."""

    def __init__(self, parent=None):
        super().__init__(parent)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        title = QLabel("确认配置")
        title.setObjectName("titleLabel")
        layout.addWidget(title)

        subtitle = QLabel("请在生成前确认您的选择")
        subtitle.setObjectName("subtitleLabel")
        layout.addWidget(subtitle)
        layout.addSpacing(8)

        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setHorizontalScrollBarPolicy(Qt.ScrollBarAlwaysOff)
        scroll.setStyleSheet("QScrollArea { border: none; background: transparent; }")

        review_content = QWidget()
        self.review_layout = QVBoxLayout(review_content)
        self.review_layout.setSpacing(8)
        self.review_layout.setContentsMargins(0, 0, 0, 0)

        fields = [
            ("projectName", "项目名称"),
            ("language", "语言"),
            ("projectType", "项目类型"),
            ("defaultModel", "默认模型"),
            ("agents", "子代理"),
            ("techStack", "技术栈"),
            ("commands", "自定义命令"),
            ("enableHooks", "启用 Hooks"),
            ("overwrite", "覆盖策略"),
            ("targetDir", "目标目录"),
        ]
        self.review_labels = {}
        for key, display in fields:
            row = QWidget()
            row.setStyleSheet("background-color: #181825; border-radius: 6px;")
            row.setMinimumHeight(40)
            rl = QHBoxLayout(row)
            rl.setContentsMargins(16, 10, 16, 10)

            lbl = QLabel(display)
            lbl.setStyleSheet(
                "font-size: 13px; font-weight: 600; color: #a6adc8; min-width: 140px;"
            )
            val = QLabel()
            val.setStyleSheet("font-size: 13px; color: #cdd6f4;")
            val.setWordWrap(True)

            rl.addWidget(lbl)
            rl.addWidget(val, 1)
            self.review_layout.addWidget(row)
            self.review_labels[key] = val

        self.review_layout.addStretch()
        scroll.setWidget(review_content)
        layout.addWidget(scroll, 1)

        nav = QHBoxLayout()
        self.back_btn = QPushButton("← 返回")
        self.back_btn.setObjectName("secondaryBtn")
        nav.addWidget(self.back_btn)
        nav.addStretch()
        self.generate_btn = QPushButton("生成配置")
        self.generate_btn.setObjectName("primaryBtn")
        nav.addWidget(self.generate_btn)
        layout.addLayout(nav)

    def set_values(self, values):
        self.review_labels["projectName"].setText(values["project_name"])
        self.review_labels["language"].setText(values["language_display"])
        self.review_labels["projectType"].setText(values["project_type_display"])
        self.review_labels["defaultModel"].setText(values["default_model_display"])
        self.review_labels["agents"].setText(
            ", ".join(values["agents_display"]) if values["agents_display"] else "None"
        )
        self.review_labels["techStack"].setText(
            ", ".join(values.get("tech_stacks_display", [])) or "未指定"
        )
        self.review_labels["commands"].setText(
            ", ".join(values["commands_display"]) if values["commands_display"] else "None"
        )
        self.review_labels["enableHooks"].setText("Yes" if values["enable_hooks"] else "No")
        self.review_labels["overwrite"].setText(values["overwrite_display"])
        self.review_labels["targetDir"].setText(values["target_dir"])


# ── Page 6: Result ────────────────────────────────────────────────────

class ResultPage(QWidget):
    """Step 7: Show generation results — success or error."""

    def __init__(self, parent=None):
        super().__init__(parent)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        self.title_label = QLabel()
        self.title_label.setObjectName("titleLabel")
        layout.addWidget(self.title_label)

        self.subtitle_label = QLabel()
        self.subtitle_label.setObjectName("subtitleLabel")
        layout.addWidget(self.subtitle_label)
        layout.addSpacing(8)

        files_label = QLabel("已创建文件:")
        files_label.setStyleSheet("font-size: 14px; font-weight: 600; color: #cdd6f4;")
        layout.addWidget(files_label)

        self.file_list = QTextEdit()
        self.file_list.setReadOnly(True)
        self.file_list.setFont(QFont("Consolas", 10))
        self.file_list.setStyleSheet(
            """
            QTextEdit {
                background-color: #181825;
                border: 1px solid #313244;
                border-radius: 6px;
                padding: 12px;
                font-family: 'Consolas', 'Courier New', monospace;
                font-size: 12px;
                color: #a6e3a1;
            }
        """
        )
        layout.addWidget(self.file_list, 1)

        self.backup_label = QLabel()
        self.backup_label.setVisible(False)
        self.backup_label.setStyleSheet(
            """
            background-color: #1e1e2e;
            border: 1px solid #f9e2af;
            border-radius: 6px;
            padding: 10px 14px;
            font-size: 12px;
            color: #f9e2af;
        """
        )
        layout.addWidget(self.backup_label)

        self.error_label = QLabel()
        self.error_label.setVisible(False)
        self.error_label.setWordWrap(True)
        self.error_label.setStyleSheet(
            """
            background-color: #1e1e2e;
            border: 1px solid #f38ba8;
            border-radius: 6px;
            padding: 10px 14px;
            font-size: 13px;
            color: #f38ba8;
        """
        )
        layout.addWidget(self.error_label)

        layout.addSpacing(8)
        nav = QHBoxLayout()
        self.start_over_btn = QPushButton("重新开始")
        self.start_over_btn.setObjectName("secondaryBtn")
        nav.addWidget(self.start_over_btn)
        nav.addStretch()
        self.exit_btn = QPushButton("退出")
        self.exit_btn.setObjectName("primaryBtn")
        nav.addWidget(self.exit_btn)
        layout.addLayout(nav)

    def set_result(self, files, target_dir, backup_path=None):
        self.title_label.setText("配置生成成功！")
        self.title_label.setStyleSheet("font-size: 22px; font-weight: 700; color: #a6e3a1;")
        self.subtitle_label.setText(f"配置已创建于: {target_dir}")
        lines = "\n".join(f"  • {f}" for f in files)
        self.file_list.setText(lines)
        self.file_list.setStyleSheet(
            """
            QTextEdit {
                background-color: #181825;
                border: 1px solid #313244;
                border-radius: 6px;
                padding: 12px;
                font-family: 'Consolas', 'Courier New', monospace;
                font-size: 12px;
                color: #a6e3a1;
            }
        """
        )
        if backup_path:
            self.backup_label.setText(
                f"之前的配置已备份到: {backup_path}"
            )
            self.backup_label.setVisible(True)
        else:
            self.backup_label.setVisible(False)
        self.error_label.setVisible(False)

    def set_error(self, message):
        self.title_label.setText("生成失败")
        self.title_label.setStyleSheet("font-size: 22px; font-weight: 700; color: #f38ba8;")
        self.subtitle_label.setText("配置生成过程中发生错误")
        self.file_list.clear()
        self.backup_label.setVisible(False)
        self.error_label.setText(message)
        self.error_label.setVisible(True)


# ── Main Window ───────────────────────────────────────────────────────

class MainWindow(QMainWindow):
    """Top-level window: step indicator sidebar + stacked content pages."""

    def __init__(self):
        super().__init__()
        self.setWindowTitle("Claude Config Generator")
        self.setMinimumSize(860, 660)

        palette = QPalette()
        palette.setColor(QPalette.Window, QColor("#1e1e2e"))
        palette.setColor(QPalette.WindowText, QColor("#cdd6f4"))
        palette.setColor(QPalette.Base, QColor("#313244"))
        palette.setColor(QPalette.Text, QColor("#cdd6f4"))
        palette.setColor(QPalette.Button, QColor("#313244"))
        palette.setColor(QPalette.ButtonText, QColor("#cdd6f4"))
        palette.setColor(QPalette.Highlight, QColor("#89b4fa"))
        self.setPalette(palette)

        central = QWidget()
        self.setCentralWidget(central)
        main_layout = QHBoxLayout(central)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)

        self.step_indicator = StepIndicator()
        main_layout.addWidget(self.step_indicator)

        self.stack = QStackedWidget()
        self.stack.setStyleSheet("background-color: #1e1e2e;")
        main_layout.addWidget(self.stack, 1)

        # Create all 8 pages
        self.preset_page = PresetPage()
        self.agents_page = AgentPage()
        self.techstack_page = TechStackPage()
        self.commands_page = CommandPage()
        self.project_page = ProjectPage()
        self.settings_page = SettingsPage()
        self.review_page = ReviewPage()
        self.result_page = ResultPage()

        # Stack indices 0-7
        self.stack.addWidget(self.preset_page)      # 0
        self.stack.addWidget(self.agents_page)       # 1
        self.stack.addWidget(self.techstack_page)    # 2
        self.stack.addWidget(self.commands_page)     # 3
        self.stack.addWidget(self.project_page)      # 4
        self.stack.addWidget(self.settings_page)     # 5
        self.stack.addWidget(self.review_page)       # 6
        self.stack.addWidget(self.result_page)       # 7

        # Wire navigation
        self.preset_page.next_btn.clicked.connect(lambda: self._go_preset_to_agents())
        self.agents_page.back_btn.clicked.connect(lambda: self._navigate(0, 0))
        self.agents_page.next_btn.clicked.connect(lambda: self._go_agents_to_techstack())
        self.techstack_page.back_btn.clicked.connect(lambda: self._navigate(1, 1))
        self.techstack_page.next_btn.clicked.connect(lambda: self._go_techstack_to_commands())
        self.commands_page.back_btn.clicked.connect(lambda: self._navigate(2, 2))
        self.commands_page.next_btn.clicked.connect(lambda: self._go_commands_to_project())
        self.project_page.back_btn.clicked.connect(lambda: self._navigate(3, 3))
        self.project_page.next_btn.clicked.connect(lambda: self._go_project_to_settings())
        self.settings_page.back_btn.clicked.connect(lambda: self._navigate(4, 4))
        self.settings_page.next_btn.clicked.connect(lambda: self._go_settings_to_review())
        self.review_page.back_btn.clicked.connect(lambda: self._navigate(5, 5))
        self.review_page.generate_btn.clicked.connect(lambda: self._generate())
        self.result_page.start_over_btn.clicked.connect(lambda: self._start_over())
        self.result_page.exit_btn.clicked.connect(lambda: self.close())

        self.current_preset = None
        self.state = self._default_state()
        self._navigate(0, 0)

    # ── navigation ────────────────────────────────────────────────

    def _navigate(self, stack_index, step_index):
        self.stack.setCurrentIndex(stack_index)
        self.step_indicator.set_current(step_index)

    @staticmethod
    def _default_state():
        return {
            "preset": None,
            "project_name": "",
            "language": "javascript",
            "language_display": "JavaScript",
            "project_type": "",
            "project_type_display": "",
            "default_model": "claude-sonnet-4-6",
            "default_model_display": "Sonnet 4.6",
            "agents": [],
            "agents_display": [],
            "commands": [],
            "commands_display": [],
            "tech_stacks": [],
            "tech_stacks_display": [],
            "custom_tech_stack": "",
            "enable_hooks": True,
            "overwrite": "ask",
            "overwrite_display": "询问",
            "target_dir": str(Path.cwd().resolve()),
        }

    def _go_preset_to_agents(self):
        if not self.preset_page.selected:
            return
        self.current_preset = self.preset_page.selected
        self.state["preset"] = self.current_preset
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.agents_page.set_defaults(info.get("agents", []))
        self._navigate(1, 1)

    def _go_agents_to_techstack(self):
        self.state.update(self.agents_page.get_values())
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.techstack_page.set_defaults(info.get("tech_stack_key", ""))
        self._navigate(2, 2)

    def _go_techstack_to_commands(self):
        self.state.update(self.techstack_page.get_values())
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.commands_page.set_defaults(info.get("commands", []))
        self._navigate(3, 3)

    def _go_commands_to_project(self):
        self.state.update(self.commands_page.get_values())
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.project_page.set_defaults(info.get("project_type", ""))
        self._navigate(4, 4)

    def _go_project_to_settings(self):
        self.state.update(self.project_page.get_values())
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.settings_page.set_defaults(info.get("enable_hooks", True))
        self._navigate(5, 5)

    def _go_settings_to_review(self):
        self.state.update(self.settings_page.get_values())
        if not self.state.get("project_name", "").strip():
            QMessageBox.warning(self, "验证错误", "项目名称不能为空。")
            return
        self.review_page.set_values(self.state)
        self._navigate(6, 6)

    # ── generate ──────────────────────────────────────────────────

    def _generate(self):
        target_dir = self.state["target_dir"]
        claude_dir = str(Path(target_dir) / ".claude")
        overwrite = self.state["overwrite"]

        claude_path = Path(claude_dir)
        backup_path = None

        if claude_path.exists():
            if overwrite == "no":
                self.result_page.set_error(
                    f"目录 {claude_dir} 已存在，且覆盖策略设置为「从不」。\n"
                    "请返回修改覆盖策略或选择其他目标目录。"
                )
                self._navigate(7, 7)
                return
            if overwrite == "ask":
                reply = QMessageBox.question(
                    self,
                    "确认覆盖",
                    f"目录 {claude_dir} 已存在，是否覆盖？",
                    QMessageBox.Yes | QMessageBox.No,
                    QMessageBox.No,
                )
                if reply != QMessageBox.Yes:
                    return
                backup_path = backup_directory(claude_path)
            elif overwrite == "yes":
                backup_path = backup_directory(claude_path)

        try:
            files = generate_config(
                target_dir=target_dir,
                preset=self.current_preset,
                project_name=self.state["project_name"],
                language=self.state["language"],
                project_type=self.state["project_type"],
                default_model=self.state["default_model"],
                agents=self.state["agents"],
                commands=self.state["commands"],
                enable_hooks=self.state["enable_hooks"],
                overwrite=overwrite,
                tech_stack_key=self.state.get("tech_stacks", [None])[0] if self.state.get("tech_stacks") else "",
                include_claude_md=True,
            )
            self.result_page.set_result(files, target_dir, backup_path)
        except Exception as exc:
            self.result_page.set_error(str(exc))

        self._navigate(7, 7)

    # ── reset ─────────────────────────────────────────────────────

    def _start_over(self):
        self.current_preset = None
        self.state = self._default_state()

        self.preset_page.selected = None
        for card in self.preset_page.preset_buttons.values():
            card.set_selected(False)
        self.preset_page.next_btn.setEnabled(False)

        self.agents_page.reset()
        self.techstack_page.reset()
        self.commands_page.reset()
        self.project_page.reset()
        self.settings_page.reset()

        self._navigate(0, 0)


# ── Entry Point ───────────────────────────────────────────────────────

def main():
    app = QApplication(sys.argv)
    app.setStyleSheet(STYLE)
    window = MainWindow()
    window.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
