"""Step 1: Agent selection page."""

from PySide6.QtWidgets import (
    QCheckBox,
    QGroupBox,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QVBoxLayout,
    QWidget,
)

from src.core.data import AGENT_LABELS
from src.ui.widgets import _page_nav


class AgentPage(QWidget):
    """Step 1: Select sub-agents (13 options, 2-column layout)."""

    AGENT_ORDER = [
        "code-reviewer", "debugger", "architect", "tester",
        "frontend-developer", "backend-developer", "ui-ux-designer",
        "devops-engineer", "database-specialist",
        "project-coordinator", "documentation-writer",
        "embedded-developer", "mobile-developer",
    ]

    def __init__(self, parent=None):
        super().__init__(parent)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(40, 40, 40, 40)
        layout.setSpacing(12)

        layout.addWidget(QLabel("配置子代理", objectName="titleLabel"))
        layout.addWidget(QLabel("选择需要的子代理，可添加自定义代理", objectName="subtitleLabel"))
        layout.addSpacing(16)

        group = QGroupBox("Sub-Agents")
        group_layout = QVBoxLayout(group)
        group_layout.setSpacing(6)

        grid = QHBoxLayout()
        grid.setSpacing(24)
        left_col = QVBoxLayout()
        right_col = QVBoxLayout()
        left_col.setSpacing(6)
        right_col.setSpacing(6)

        self.agent_checkboxes = {}
        mid = (len(self.AGENT_ORDER) + 1) // 2
        for i, key in enumerate(self.AGENT_ORDER):
            cb = QCheckBox(AGENT_LABELS.get(key, key))
            cb.setChecked(True)
            self.agent_checkboxes[key] = cb
            if i < mid:
                left_col.addWidget(cb)
            else:
                right_col.addWidget(cb)

        grid.addLayout(left_col)
        grid.addLayout(right_col)
        group_layout.addLayout(grid)

        self.custom_agents = QLineEdit()
        self.custom_agents.setPlaceholderText("自定义代理（逗号分隔，如 security-auditor, docs-writer）")
        group_layout.addWidget(self.custom_agents)
        layout.addWidget(group)

        layout.addStretch()

        nav, self.back_btn, self.next_btn = _page_nav("← 返回", "下一步: 技术栈 →")
        layout.addLayout(nav)

    def get_values(self):
        agents = [k for k, cb in self.agent_checkboxes.items() if cb.isChecked()]
        custom = [a.strip() for a in self.custom_agents.text().split(",") if a.strip()]
        all_agents = agents + [a for a in custom if a not in agents]
        return {
            "agents": all_agents,
            "agents_display": [AGENT_LABELS.get(k, k) for k in all_agents],
        }

    def set_defaults(self, agents):
        for key, cb in self.agent_checkboxes.items():
            cb.setChecked(key in agents)
        self.custom_agents.clear()

    def reset(self):
        for cb in self.agent_checkboxes.values():
            cb.setChecked(True)
        self.custom_agents.clear()
