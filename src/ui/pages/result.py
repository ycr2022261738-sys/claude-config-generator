"""Step 7: Result page — show generation results or error."""

from PySide6.QtGui import QFont
from PySide6.QtWidgets import (
    QHBoxLayout,
    QLabel,
    QPushButton,
    QTextEdit,
    QVBoxLayout,
    QWidget,
)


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
