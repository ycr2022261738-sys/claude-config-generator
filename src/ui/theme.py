"""Catppuccin Mocha Dark Theme stylesheet and colour constants."""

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
