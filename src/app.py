"""Application entry point — initialises QApplication and shows MainWindow."""

import os
import sys


def _setup_qt_dll_path():
    """Ensure Qt DLLs can be found before importing PySide6 (Windows)."""
    import importlib.util
    spec = importlib.util.find_spec("PySide6")
    if spec and spec.submodule_search_locations:
        for loc in spec.submodule_search_locations:
            if os.path.isdir(loc):
                os.add_dll_directory(loc)


def main():
    _setup_qt_dll_path()

    from PySide6.QtWidgets import QApplication

    from src.ui.main_window import MainWindow
    from src.ui.theme import STYLE

    app = QApplication(sys.argv)
    app.setStyleSheet(STYLE)
    window = MainWindow()
    window.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
