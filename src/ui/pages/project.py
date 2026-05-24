"""Step 4: Project metadata page."""

from pathlib import Path

from PySide6.QtWidgets import (
    QComboBox,
    QLabel,
    QLineEdit,
    QVBoxLayout,
    QWidget,
)

from src.ui.widgets import _field_label, _page_nav

LANGUAGE_MAP = {
    "JavaScript": "javascript",
    "TypeScript": "typescript",
    "Python": "python",
    "Go": "go",
    "Rust": "rust",
    "C": "c",
    "C++": "cpp",
    "Java": "java",
    "Other": "other",
}

MODEL_MAP = {
    "DeepSeek V4 Pro": "deepseek-v4-pro",
    "DeepSeek V4 Flash": "deepseek-v4-flash",
    "Sonnet 4.6": "claude-sonnet-4-6",
    "Opus 4.6": "claude-opus-4-6",
    "Haiku 4.5": "claude-haiku-4-5-20251001",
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
        self.language.setCurrentText("Python")
        layout.addWidget(self.language)

        layout.addWidget(_field_label("项目类型"))
        self.project_type = QComboBox()
        self.project_type.addItems(list(PROJECT_TYPE_MAP.keys()))
        layout.addWidget(self.project_type)

        layout.addWidget(_field_label("默认 Claude 模型"))
        self.default_model = QComboBox()
        self.default_model.addItems(list(MODEL_MAP.keys()))
        self.default_model.setCurrentText("DeepSeek V4 Pro")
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
        self.language.setCurrentText("Python")
        self.project_type.setCurrentIndex(0)
        self.default_model.setCurrentText("DeepSeek V4 Pro")
