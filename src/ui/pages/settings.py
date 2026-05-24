"""Step 5: Settings page — hooks, overwrite strategy, target directory."""

from pathlib import Path

from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QCheckBox,
    QComboBox,
    QFileDialog,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QPushButton,
    QVBoxLayout,
    QWidget,
)

from src.ui.widgets import _field_label, _page_nav

OVERWRITE_MAP = {
    "询问": "ask",
    "总是覆盖": "yes",
    "从不覆盖": "no",
}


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
