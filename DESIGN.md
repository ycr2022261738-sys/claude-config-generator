# Qt Desktop Wizard — Architecture Design

## Overview

A PySide6 desktop wizard application that replicates the `claude-config-generator` CLI tool's interactive flow. The user selects a preset, fills in configuration options, reviews their choices, and generates `.claude/` configuration files — all through a 4-page wizard with a dark theme.

---

## 1. Component Tree

```
MainWindow (QMainWindow)
├── QHBoxLayout (central widget)
│   ├── StepIndicator (QWidget, fixed width 200px)
│   │   └── QVBoxLayout
│   │       ├── StepLabel("Preset",       index=0, active=current)
│   │       ├── StepLabel("Configure",    index=1, active=current)
│   │       ├── StepLabel("Confirm",      index=2, active=current)
│   │       └── StepLabel("Result",       index=3, active=current)
│   │
│   └── QStackedWidget (content area)
│       ├── [0] PresetPage     — preset selection (3 cards)
│       ├── [1] ConfigPage     — form inside QScrollArea
│       ├── [2] ConfirmPage    — read-only review of all choices
│       └── [3] ResultPage     — success / error result
```

---

## 2. Data Flow

A single Python dict (`self.config`) lives on `MainWindow` and is passed between pages:

```python
self.config = {
    "preset": "",           # "fullstack" | "backend" | "cli-tool"
    "projectName": "",      # str
    "language": "",         # str
    "projectType": "",      # str
    "defaultModel": "",     # str
    "agents": [],           # list[str]
    "commands": [],         # list[str]
    "enableHooks": True,    # bool
    "overwrite": "ask",     # "ask" | "yes" | "no"
    "targetDir": "",        # str
    "generatedFiles": [],   # list[str]
    "backupPath": "",       # str or None
}
```

### Flow

1. **PresetPage → MainWindow**: User clicks a preset card → `on_preset_selected(preset)` pre-fills config defaults
2. **MainWindow → ConfigPage**: Pre-filled config populates form widgets
3. **ConfigPage → MainWindow**: User clicks Next → `collect()` returns dict, merged into config
4. **MainWindow → ConfirmPage**: Config dict rendered as read-only summary
5. **ConfirmPage → MainWindow**: User clicks Generate → calls `generator.generate_config(...)`
6. **MainWindow → ResultPage**: Generated file list displayed

---

## 3. File List

| File | Description |
|------|-------------|
| `generator.py` | Core generation logic, no Qt dependency, 5 exported functions |
| `main.py` | Qt app entry, MainWindow + 4 page classes + StepIndicator |
| `requirements.txt` | `PySide6>=6.5.0` |
| `DESIGN.md` | This document |

---

## 4. Page Specifications

### Page 0 — PresetPage
- 3 card buttons (fullstack/backend/cli-tool)
- Selected card gets blue border (#89b4fa)
- "Next: Configure →" button at bottom

### Page 1 — ConfigPage (QScrollArea)
- projectName QLineEdit, language QComboBox, projectType QComboBox
- defaultModel QComboBox, agents QGroupBox(4 checkboxes)
- commands QGroupBox(3 checkboxes), enableHooks QCheckBox
- overwrite QComboBox, targetDir QLineEdit + Browse button
- Back / Next buttons
- `apply_preset(key)` method for pre-fill

### Page 2 — ConfirmPage
- Scrollable read-only review of all 9 config fields
- Back / Generate buttons

### Page 3 — ResultPage
- Success: green title + file list + optional backup warning
- Error: red title + error message
- Start Over / Exit buttons

---

## 5. Styling (Catppuccin Mocha)

| Color | Hex |
|-------|-----|
| Base | #1e1e2e |
| Mantle (sidebar) | #181825 |
| Surface | #313244 |
| Surface1 | #45475a |
| Text | #cdd6f4 |
| Subtext | #a6adc8 |
| Accent Blue | #89b4fa |
| Success Green | #a6e3a1 |
| Warning Yellow | #f9e2af |
| Error Red | #f38ba8 |

---

## 6. API Between Modules

### generator.py → main.py

```python
from generator import generate_config

files = generate_config(
    target_dir, claude_dir, preset,
    include_claude_md=True, agents=[], commands=[],
    dry_run=False, force=False
)
# Returns list[str] of relative file paths
```

### main.py internal signals

Pages emit signals, MainWindow connects them to slots:
- PresetPage: `preset_selected(str)`
- ConfigPage: `next_clicked(dict)`, `back_clicked()`
- ConfirmPage: `generate_clicked()`, `back_clicked()`
- ResultPage: `start_over_clicked()`, `exit_clicked()`

---

## 7. Implementation Order

1. `generator.py` — standalone, testable
2. `main.py` skeleton — MainWindow + QStackedWidget + StepIndicator
3. PresetPage → ConfigPage → ConfirmPage → ResultPage
4. Styling application
5. Signal/slot wiring and end-to-end test
