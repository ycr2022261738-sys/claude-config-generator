"""MainWindow: top-level window with step indicator sidebar + stacked content pages."""

from pathlib import Path

from PySide6.QtGui import QColor, QPalette
from PySide6.QtWidgets import (
    QHBoxLayout,
    QMainWindow,
    QMessageBox,
    QStackedWidget,
    QWidget,
)

from src.core.generator import backup_directory, generate_config
from src.ui.pages.agent import AgentPage
from src.ui.pages.command import CommandPage
from src.ui.pages.preset import PRESET_DISPLAY, PresetPage
from src.ui.pages.project import ProjectPage
from src.ui.pages.result import ResultPage
from src.ui.pages.review import ReviewPage
from src.ui.pages.settings import SettingsPage
from src.ui.pages.tech_stack import TechStackPage
from src.ui.widgets import StepIndicator


class MainWindow(QMainWindow):
    """Top-level window: step indicator sidebar + stacked content pages."""

    def __init__(self):
        super().__init__()
        self.setWindowTitle("Claude Config Generator")
        self.setMinimumSize(860, 660)

        palette = QPalette()
        palette.setColor(QPalette.Window, QColor("#1e1e2e"))
        palette.setColor(QPalette.WindowText, QColor("#cdd6f4"))
        palette.setColor(QPalette.Base, QColor("#313244"))
        palette.setColor(QPalette.Text, QColor("#cdd6f4"))
        palette.setColor(QPalette.Button, QColor("#313244"))
        palette.setColor(QPalette.ButtonText, QColor("#cdd6f4"))
        palette.setColor(QPalette.Highlight, QColor("#89b4fa"))
        self.setPalette(palette)

        central = QWidget()
        self.setCentralWidget(central)
        main_layout = QHBoxLayout(central)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)

        self.step_indicator = StepIndicator()
        main_layout.addWidget(self.step_indicator)

        self.stack = QStackedWidget()
        self.stack.setStyleSheet("background-color: #1e1e2e;")
        main_layout.addWidget(self.stack, 1)

        # Create all 8 pages
        self.preset_page = PresetPage()
        self.agents_page = AgentPage()
        self.techstack_page = TechStackPage()
        self.commands_page = CommandPage()
        self.project_page = ProjectPage()
        self.settings_page = SettingsPage()
        self.review_page = ReviewPage()
        self.result_page = ResultPage()

        # Stack indices 0-7
        self.stack.addWidget(self.preset_page)      # 0
        self.stack.addWidget(self.agents_page)       # 1
        self.stack.addWidget(self.techstack_page)    # 2
        self.stack.addWidget(self.commands_page)     # 3
        self.stack.addWidget(self.project_page)      # 4
        self.stack.addWidget(self.settings_page)     # 5
        self.stack.addWidget(self.review_page)       # 6
        self.stack.addWidget(self.result_page)       # 7

        # Wire navigation
        self.preset_page.next_btn.clicked.connect(lambda: self._go_preset_to_agents())
        self.agents_page.back_btn.clicked.connect(lambda: self._navigate(0, 0))
        self.agents_page.next_btn.clicked.connect(lambda: self._go_agents_to_techstack())
        self.techstack_page.back_btn.clicked.connect(lambda: self._navigate(1, 1))
        self.techstack_page.next_btn.clicked.connect(lambda: self._go_techstack_to_commands())
        self.commands_page.back_btn.clicked.connect(lambda: self._navigate(2, 2))
        self.commands_page.next_btn.clicked.connect(lambda: self._go_commands_to_project())
        self.project_page.back_btn.clicked.connect(lambda: self._navigate(3, 3))
        self.project_page.next_btn.clicked.connect(lambda: self._go_project_to_settings())
        self.settings_page.back_btn.clicked.connect(lambda: self._navigate(4, 4))
        self.settings_page.next_btn.clicked.connect(lambda: self._go_settings_to_review())
        self.review_page.back_btn.clicked.connect(lambda: self._navigate(5, 5))
        self.review_page.generate_btn.clicked.connect(lambda: self._generate())
        self.result_page.start_over_btn.clicked.connect(lambda: self._start_over())
        self.result_page.exit_btn.clicked.connect(lambda: self.close())

        self.current_preset = None
        self.state = self._default_state()
        self._navigate(0, 0)

    # ── navigation ────────────────────────────────────────────────

    def _navigate(self, stack_index, step_index):
        self.stack.setCurrentIndex(stack_index)
        self.step_indicator.set_current(step_index)

    @staticmethod
    def _default_state():
        return {
            "preset": None,
            "project_name": "",
            "language": "python",
            "language_display": "Python",
            "project_type": "",
            "project_type_display": "",
            "default_model": "claude-opus-4-6",
            "default_model_display": "Opus 4.6",
            "agents": [],
            "agents_display": [],
            "commands": [],
            "commands_display": [],
            "tech_stacks": [],
            "tech_stacks_display": [],
            "custom_tech_stack": "",
            "enable_hooks": True,
            "overwrite": "ask",
            "overwrite_display": "询问",
            "target_dir": str(Path.cwd().resolve()),
        }

    def _go_preset_to_agents(self):
        if not self.preset_page.selected:
            return
        self.current_preset = self.preset_page.selected
        self.state["preset"] = self.current_preset
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.agents_page.set_defaults(info.get("agents", []))
        self._navigate(1, 1)

    def _go_agents_to_techstack(self):
        self.state.update(self.agents_page.get_values())
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.techstack_page.set_defaults(info.get("tech_stack_keys", []))
        self._navigate(2, 2)

    def _go_techstack_to_commands(self):
        self.state.update(self.techstack_page.get_values())
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.commands_page.set_defaults(info.get("commands", []))
        self._navigate(3, 3)

    def _go_commands_to_project(self):
        self.state.update(self.commands_page.get_values())
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.project_page.set_defaults(info.get("project_type", ""))
        self._navigate(4, 4)

    def _go_project_to_settings(self):
        self.state.update(self.project_page.get_values())
        info = PRESET_DISPLAY.get(self.current_preset, {})
        self.settings_page.set_defaults(info.get("enable_hooks", True))
        self._navigate(5, 5)

    def _go_settings_to_review(self):
        self.state.update(self.settings_page.get_values())
        if not self.state.get("project_name", "").strip():
            QMessageBox.warning(self, "验证错误", "项目名称不能为空。")
            return
        self.review_page.set_values(self.state)
        self._navigate(6, 6)

    # ── generate ──────────────────────────────────────────────────

    def _generate(self):
        target_dir = self.state["target_dir"]
        claude_dir = str(Path(target_dir) / ".claude")
        overwrite = self.state["overwrite"]

        claude_path = Path(claude_dir)
        backup_path = None

        if claude_path.exists():
            if overwrite == "no":
                self.result_page.set_error(
                    f"目录 {claude_dir} 已存在，且覆盖策略设置为「从不」。\n"
                    "请返回修改覆盖策略或选择其他目标目录。"
                )
                self._navigate(7, 7)
                return
            if overwrite == "ask":
                reply = QMessageBox.question(
                    self,
                    "确认覆盖",
                    f"目录 {claude_dir} 已存在，是否覆盖？",
                    QMessageBox.Yes | QMessageBox.No,
                    QMessageBox.No,
                )
                if reply != QMessageBox.Yes:
                    return
                backup_path = backup_directory(claude_path)
            elif overwrite == "yes":
                backup_path = backup_directory(claude_path)

        try:
            files, warnings = generate_config(
                target_dir=target_dir,
                preset=self.current_preset,
                project_name=self.state["project_name"],
                language=self.state["language"],
                project_type=self.state["project_type"],
                default_model=self.state["default_model"],
                agents=self.state["agents"],
                commands=self.state["commands"],
                enable_hooks=self.state["enable_hooks"],
                overwrite=overwrite,
                tech_stack_key=self.state.get("tech_stacks", [None])[0] if self.state.get("tech_stacks") else "",
                include_claude_md=True,
                include_refactor_workflow=(self.current_preset == "refactor"),
            )
            if warnings:
                QMessageBox.warning(
                    self,
                    "生成警告",
                    "以下模板未找到，已生成占位文件:\n" + "\n".join(warnings),
                )
            self.result_page.set_result(files, target_dir, backup_path)
        except FileExistsError as exc:
            self.result_page.set_error(
                f"目标目录 {claude_dir} 已存在且无法覆盖。\n\n"
                f"{exc}\n\n"
                "请返回修改覆盖策略或选择其他目标目录。"
            )
        except PermissionError as exc:
            self.result_page.set_error(
                f"权限不足，无法写入目标目录:\n\n{exc}\n\n"
                "请检查目录权限。"
            )
        except ValueError as exc:
            self.result_page.set_error(
                f"模板渲染错误:\n\n{exc}\n\n"
                "请检查模板文件是否正确，可尝试重新安装。"
            )
        except Exception as exc:
            self.result_page.set_error(
                f"生成配置时发生错误:\n\n{exc}\n\n"
                "请检查日志或重试。"
            )

        self._navigate(7, 7)

    # ── reset ─────────────────────────────────────────────────────

    def _start_over(self):
        self.current_preset = None
        self.state = self._default_state()

        self.preset_page.selected = None
        for cb in self.preset_page.preset_checkboxes.values():
            cb.setChecked(False)
        self.preset_page.next_btn.setEnabled(False)

        self.agents_page.reset()
        self.techstack_page.reset()
        self.commands_page.reset()
        self.project_page.reset()
        self.settings_page.reset()

        self._navigate(0, 0)
