"""Step 0: Preset selection page."""

from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QCheckBox,
    QHBoxLayout,
    QLabel,
    QPushButton,
    QScrollArea,
    QVBoxLayout,
    QWidget,
)

from src.core.data import PRESET_CONFIGS

# UI-specific metadata overlay for presets — complements PRESET_CONFIGS
# with descriptions, tech stack, project type, hooks, and tech_stack_keys.
_PRESET_META = {
    "fullstack": {
        "description": "全栈 Web 应用（9 个代理，3 个命令）",
        "tech_stack": "Next.js 14+, TypeScript, FastAPI, PostgreSQL",
        "project_type": "fullstack",
        "enable_hooks": True,
        "tech_stack_keys": ["nextjs", "python-fastapi"],
    },
    "backend": {
        "description": "后端 API 服务（6 个代理，3 个命令）",
        "tech_stack": "Python 3.11+, FastAPI, SQLAlchemy",
        "project_type": "backend",
        "enable_hooks": True,
        "tech_stack_keys": ["python-fastapi"],
    },
    "cli": {
        "description": "命令行工具（3 个代理，2 个命令）",
        "tech_stack": "Node.js, Commander, Inquirer",
        "project_type": "cli",
        "enable_hooks": False,
        "tech_stack_keys": ["node-express"],
    },
    "frontend": {
        "description": "纯前端开发（7 个代理，3 个命令）",
        "tech_stack": "Next.js 14+, TypeScript, Tailwind CSS",
        "project_type": "frontend",
        "enable_hooks": True,
        "tech_stack_keys": ["nextjs"],
    },
    "embedded": {
        "description": "嵌入式/IoT 开发（7 个代理，2 个命令）",
        "tech_stack": "C, C++, FreeRTOS, GCC, ARM, STM32 HAL",
        "project_type": "embedded",
        "enable_hooks": False,
        "tech_stack_keys": ["c-embedded"],
    },
    "mobile": {
        "description": "移动端 App 开发（7 个代理，3 个命令）",
        "tech_stack": "Expo (React Native), TypeScript",
        "project_type": "mobile",
        "enable_hooks": True,
        "tech_stack_keys": ["react-native"],
    },
    "refactor": {
        "description": "代码重构（6 个代理，2 个命令）",
        "tech_stack": "使用项目现有技术栈",
        "project_type": "refactor",
        "enable_hooks": False,
        "tech_stack_keys": ["other"],
    },
    "all": {
        "description": "一键全部代理（13 个代理，3 个命令）",
        "tech_stack": "全代理，自由选择技术栈",
        "project_type": "all",
        "enable_hooks": True,
        "tech_stack_keys": [],
    },
    "custom": {
        "description": "自定义逐个选择代理及技术栈",
        "tech_stack": "自由选择所有配置项",
        "project_type": "",
        "enable_hooks": True,
        "tech_stack_keys": [],
    },
}

# Build PRESET_DISPLAY from shared PRESET_CONFIGS + UI metadata overlay
PRESET_DISPLAY = {}
for _pk, _cfg in PRESET_CONFIGS.items():
    _meta = _PRESET_META.get(_pk, {})
    PRESET_DISPLAY[_pk] = {
        "name": _cfg["name"],
        "agents": _cfg["agents"],
        "commands": _cfg["commands"],
        "description": _meta.get("description", ""),
        "tech_stack": _meta.get("tech_stack", ""),
        "project_type": _meta.get("project_type", _pk),
        "enable_hooks": _meta.get("enable_hooks", True),
        "tech_stack_keys": _meta.get("tech_stack_keys", []),
    }


class PresetPage(QWidget):
    """Step 0: Select a project preset via checkboxes (single-select)."""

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
        scroll_layout.setSpacing(6)

        self.preset_checkboxes = {}
        self._preset_keys = []
        for key, info in PRESET_DISPLAY.items():
            self._preset_keys.append(key)
            row = QWidget()
            row.setStyleSheet("background-color: #181825; border-radius: 6px;")
            row.setMinimumHeight(72)
            rl = QHBoxLayout(row)
            rl.setContentsMargins(16, 10, 16, 10)
            rl.setSpacing(12)

            cb = QCheckBox(info["name"])
            cb.setChecked(False)
            cb.clicked.connect(lambda checked=False, k=key: self._select(k))
            rl.addWidget(cb)

            text_col = QVBoxLayout()
            text_col.setSpacing(2)
            desc = QLabel(info.get("description", ""))
            desc.setStyleSheet(
                "font-size: 12px; color: #a6adc8; background: transparent; border: none;"
            )
            tech = QLabel(info.get("tech_stack", ""))
            tech.setStyleSheet(
                "font-size: 11px; color: #89b4fa; background: transparent; border: none;"
            )
            text_col.addWidget(desc)
            text_col.addWidget(tech)
            rl.addLayout(text_col, 1)

            scroll_layout.addWidget(row)
            self.preset_checkboxes[key] = cb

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
        for k, cb in self.preset_checkboxes.items():
            cb.setChecked(k == key)
        self.next_btn.setEnabled(True)
