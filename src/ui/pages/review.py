"""Step 6: Review page — confirm all selections before generating."""

from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QHBoxLayout,
    QLabel,
    QPushButton,
    QScrollArea,
    QVBoxLayout,
    QWidget,
)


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
