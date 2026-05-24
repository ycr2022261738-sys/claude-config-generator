"""Shared UI widgets: StepIndicator sidebar, field label and page nav helpers."""

from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QHBoxLayout,
    QLabel,
    QPushButton,
    QVBoxLayout,
    QWidget,
)


def _field_label(text):
    """Create a consistently styled label for form fields."""
    lbl = QLabel(text)
    lbl.setStyleSheet("font-size: 13px; font-weight: 600; color: #cdd6f4;")
    return lbl


def _page_nav(back_text="← Back", next_text="Next →"):
    """Return (nav_layout, back_btn, next_btn) for a wizard page footer."""
    nav = QHBoxLayout()
    back_btn = QPushButton(back_text)
    back_btn.setObjectName("secondaryBtn")
    nav.addWidget(back_btn)
    nav.addStretch()
    next_btn = QPushButton(next_text)
    next_btn.setObjectName("primaryBtn")
    nav.addWidget(next_btn)
    return nav, back_btn, next_btn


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
