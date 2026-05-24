"""Step 2: Tech stack selection page."""

from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QCheckBox,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QScrollArea,
    QVBoxLayout,
    QWidget,
)

from src.ui.widgets import _field_label, _page_nav

TECH_STACK_OPTIONS = {
    "react-node": {"name": "React + Node.js", "desc": "React 18+ 前端 + Express/Node.js 后端"},
    "vue-node": {"name": "Vue + Node.js", "desc": "Vue 3 前端 + Express/Node.js 后端"},
    "nextjs": {"name": "Next.js", "desc": "Next.js 14+, React 18+, TypeScript, Tailwind CSS"},
    "node-express": {"name": "Node.js + Express", "desc": "Node.js, Express, Commander, Inquirer"},
    "python-fastapi": {"name": "Python FastAPI", "desc": "Python 3.11+, FastAPI, SQLAlchemy, PostgreSQL"},
    "python-django": {"name": "Python Django", "desc": "Django 全栈 Web 框架"},
    "go-gin": {"name": "Go + Gin", "desc": "Go 语言 Gin 框架后端"},
    "rust-actix": {"name": "Rust + Actix", "desc": "Rust Actix Web 框架"},
    "react-native": {"name": "React Native", "desc": "Expo (React Native), TypeScript"},
    "electron": {"name": "Electron", "desc": "Electron 桌面应用"},
    "c-embedded": {"name": "C/C++ 嵌入式", "desc": "C, C++, FreeRTOS, GCC, ARM, STM32 HAL"},
    "other": {"name": "其他", "desc": "使用项目现有技术栈或自定义"},
}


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

    def set_defaults(self, tech_stack_keys):
        for key, cb in self.tech_checkboxes.items():
            cb.setChecked(key in (tech_stack_keys or []))
        self.custom_tech.clear()

    def reset(self):
        for cb in self.tech_checkboxes.values():
            cb.setChecked(False)
        self.custom_tech.clear()
