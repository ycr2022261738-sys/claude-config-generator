"""Step 3: Command selection page."""

from PySide6.QtWidgets import (
    QCheckBox,
    QGroupBox,
    QLabel,
    QLineEdit,
    QVBoxLayout,
    QWidget,
)

from src.ui.widgets import _page_nav

CMD_LABELS = {
    "review": "Review",
    "test": "Test",
    "deploy": "Deploy",
}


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
