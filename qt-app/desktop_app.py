"""
Claude Config Generator — Desktop Wizard (Tkinter)
A wizard-style GUI for generating Claude Code project configurations.
Uses tkinter (bundled with Python) for maximum portability.
"""

import sys
import os
import json
import shutil
from datetime import datetime
from pathlib import Path
from tkinter import Tk, Frame, Label, Button, Entry, Checkbutton, BooleanVar, \
    StringVar, IntVar, messagebox, filedialog, ttk
from tkinter import font as tkfont


# =============================================================================
# Generator Logic (same as generator.py with no dependency)
# =============================================================================

PRESET_CONFIGS = {
    "fullstack": {"name": "Fullstack", "agents": ["code-reviewer","debugger","architect","tester"], "commands": ["review","test","deploy"]},
    "backend":   {"name": "Backend",   "agents": ["code-reviewer","debugger","architect"],       "commands": ["review","test","deploy"]},
    "cli-tool":  {"name": "CLI Tool",  "agents": ["code-reviewer","debugger","tester"],          "commands": ["review","test"]},
}

PROJECT_TYPES = {"Fullstack application": "fullstack", "Backend service / API": "backend",
                 "CLI tool": "cli-tool", "Library / Package": "library", "Web application": "web-app"}
LANGUAGES = ["JavaScript", "TypeScript", "Python", "Go", "Rust", "C", "C++", "Java", "Other"]
MODELS = {"Sonnet 4.6 (balanced)": "claude-sonnet-4-6", "Opus 4.6 (best)": "claude-opus-4-6", "Haiku 4.5 (fast)": "claude-haiku-4-5-20251001"}
OVERWRITE_POLICIES = {"Ask before overwriting": "ask", "Always overwrite": "yes", "Never overwrite": "no"}

from typing import Optional
def backup_directory(path: Path) -> Optional[str]:
    if not path.exists(): return None
    suffix = datetime.now().strftime(".bak.%Y%m%d_%H%M%S")
    backup_path = path.with_name(path.name + suffix)
    shutil.move(str(path), str(backup_path))
    return str(backup_path)

def build_agent_content(agent_type: str) -> str:
    agents = {
        "code-reviewer": "# Code Reviewer Agent\n\nYou are a thorough code reviewer.\n\n## Focus Areas\n- Logic errors and edge cases\n- Performance bottlenecks\n- Security vulnerabilities (OWASP Top 10)\n- Code style consistency\n- Test coverage gaps\n\n## Workflow\n1. Read the diff or relevant source files\n2. Identify issues by severity (blocking/major/minor)\n3. Suggest concrete fixes with code examples\n4. Flag blocking issues before merge\n5. Verify test coverage for changed code\n",
        "debugger": "# Debugger Agent\n\nYou are a debugging specialist.\n\n## Focus Areas\n- Root cause analysis of reported bugs\n- Reproducing intermittent failures\n- Logic errors and race conditions\n- Memory leaks and resource issues\n- API integration and data flow problems\n\n## Workflow\n1. Reproduce the issue with a minimal test case\n2. Narrow down root cause via logging or binary search\n3. Isolate the triggering code path and condition\n4. Propose and implement a fix\n5. Verify with the reproduction case and existing tests\n",
        "architect": "# Architect Agent\n\nYou design system architecture and component structure.\n\n## Focus Areas\n- Modularity: independently testable components\n- Scalability: design for growth without over-engineering\n- Maintainability: clarity over cleverness\n- Separation of concerns: clear layer boundaries\n- Data flow: well-defined component interfaces\n\n## Workflow\n1. Understand requirements, constraints, and trade-offs\n2. Propose architecture options with trade-off analysis\n3. Define component interfaces, contracts, and data models\n4. Document key decisions and rationale\n5. Review for consistency and completeness\n",
        "tester": "# Tester Agent\n\nYou write and run tests with a test-driven approach.\n\n## Focus Areas\n- Edge case coverage and boundary conditions\n- Integration testing across component boundaries\n- Regression testing to catch unintended changes\n- Performance benchmarking for critical paths\n- Error path and exception handling verification\n\n## Workflow\n1. Understand expected behavior from requirements\n2. Write tests before implementation (TDD)\n3. Cover happy path, edge cases, and error paths\n4. Run full test suite and report actionable results\n5. Verify code coverage and identify untested paths\n",
    }
    return agents.get(agent_type, f"# {agent_type} Agent\n\nSpecialized agent for {agent_type} tasks.\n")

def build_command_content(cmd_type: str) -> str:
    commands = {
        "review": "# /review — Code Review\n\nReview staged or specified changes for quality and correctness.\n\n## Workflow\n1. Examine the diff and understand each change's context\n2. Check for logic errors, bugs, and security issues\n3. Evaluate code style and consistency\n4. Identify test coverage gaps\n5. Assess performance implications\n\nProvide a structured report with severity ratings.\n",
        "test": "# /test — Run Tests\n\nExecute the project's test suite and report results.\n\n## Workflow\n1. Run the full test suite or specified test files\n2. For each failure, show test name and error message\n3. Suggest likely root causes for failures\n4. Summarize: total, passed, failed, skipped\n\nReport with actionable guidance for any failures.\n",
        "deploy": "# /deploy — Deploy\n\nRun the deployment workflow with verification at each step.\n\n## Workflow\n1. Verify all tests pass before deployment\n2. Build the project and validate output\n3. Deploy to the target environment\n4. Run smoke tests against deployed instance\n5. Report deployment status\n\nAbort on any failure and report immediately.\n",
    }
    return commands.get(cmd_type, f"# /{cmd_type}\n\nCustom command for {cmd_type} workflow.\n")

def generate_config(target_dir, preset="", project_name="", language="JavaScript",
                    project_type="library", default_model="claude-sonnet-4-6",
                    agents=None, commands=None, include_claude_md=True, force=False):
    agents = agents or []
    commands = commands or []
    target = Path(target_dir)
    claude_dir = target / ".claude"
    if claude_dir.exists():
        if not force:
            raise FileExistsError(f"{claude_dir} already exists. Use force=True to overwrite.")
        backup_directory(claude_dir)
    project_name = project_name or preset or "my-project"
    variables = {"projectName": project_name, "language": language,
                 "projectType": project_type or preset or "library",
                 "defaultModel": default_model, "agents": agents, "commands": commands}
    claude_dir.mkdir(parents=True, exist_ok=True)
    created = []
    if include_claude_md:
        content = _build_claude_md(variables)
        (claude_dir / "CLAUDE.md").write_text(content, encoding="utf-8")
        created.append(".claude/CLAUDE.md")
    settings = {"model": default_model, "permissions": {"allow": {"read": ["**/*"],
                "edit": ["src/**/*.py", "src/**/*.js", "src/**/*.ts"],
                "command": ["pytest", "npm test", "npm run lint"]}}}
    (claude_dir / "settings.local.json").write_text(json.dumps(settings, indent=2) + "\n", encoding="utf-8")
    created.append(".claude/settings.local.json")
    if agents:
        (claude_dir / "agents").mkdir(exist_ok=True)
        for a in agents:
            (claude_dir / "agents" / f"{a}.md").write_text(build_agent_content(a), encoding="utf-8")
            created.append(f".claude/agents/{a}.md")
    if commands:
        (claude_dir / "commands").mkdir(exist_ok=True)
        for c in commands:
            (claude_dir / "commands" / f"{c}.md").write_text(build_command_content(c), encoding="utf-8")
            created.append(f".claude/commands/{c}.md")
    return created

def _build_claude_md(v):
    lines = [f"# {v['projectName']}", "", "## Overview", f"- **Language**: {v['language']}",
             f"- **Type**: {v['projectType']}", f"- **Default Model**: {v['defaultModel']}",
             "", "## Conventions", "- Follow existing code style", "- Write tests alongside implementation",
             "- Keep functions small and focused"]
    if v['agents']:
        lines += ["", "## Agent Teams Usage Guide", "", "This project uses Claude Code Agent Teams:", ""]
        for a in v['agents']: lines.append(f"- **@{a}** — .claude/agents/{a}.md")
        lines += ["", "### Best Practices", "- Assign one task per agent invocation",
                   "- Review agent output before merging", "- Keep agent definitions focused",
                   "", "### Agent Team Collaboration Rules", "",
                   "When development, debugging, testing, review, or complex task decomposition is needed, Agent Teams should be organized automatically based on the current project's `.claude/` configuration, prioritizing reuse of existing capabilities.",
                   "", "#### Configuration Reading Requirements", "",
                   "Before forming a Team, read and understand the following configurations first:",
                   "", "- `.claude/agents/`", "- `.claude/commands/`", "- `.claude/settings*`",
                   "- `CLAUDE.md`", "- `.claude/decisions.md`", "- `.claude/project-boundaries.yaml`",
                   "- `.claude/safety-rules.md`", "- `.claude/quality-profile.yaml`",
                   "", "If some files do not exist, ignore them — do not report errors or block the process.",
                   "", "#### Team Formation Principles", "",
                   "1. Prioritize reusing existing Agents; do not proactively create new roles.",
                   "2. Do not assume capabilities or responsibilities that don't exist in the project.",
                   "3. Keep the Team \"minimal but effective\" — avoid role duplication or excessive complexity.",
                   "4. Respect project boundaries, existing technical decisions, and safety rules.",
                   "5. For missing capabilities, propose additions rather than fabricating Agents.",
                   "6. Organize collaboration dynamically based on task complexity; don't force multi-Agent for simple tasks.",
                   "", "#### Agent Definition Requirements", "",
                   "For each Agent participating in collaboration, specify:",
                   "", "- **Role**: The specialized domain",
                   "- **Responsibility**: Specific tasks to execute",
                   "- **Trigger Conditions**: When to participate",
                   "- **Collaboration Rules**: How to coordinate with other Agents",
                   "", "#### Team Output Requirements", "",
                   "When presenting a Team, provide:",
                   "", "- Team topology", "- Agent responsibilities and division of work",
                   "- Collaboration workflow", "- Escalation path",
                   "- Suggested additional capabilities for the current project (if any)",
                   "", "#### Collaboration Mode Suggestions", "",
                   "Default working approach:",
                   "", "1. **Developer Agent** — Implements features and modifies code.",
                   "2. **Debugger Agent** — Locates issues, analyzes anomalies, and investigates logs.",
                   "3. **Tester Agent** — Handles testing strategy, regression verification, and boundary checks.",
                   "4. **Reviewer Agent** — Performs final quality review and risk assessment.",
                   "", "The specific organization should be dynamically determined by the project's existing configuration, not a fixed team structure.",
                   "", "#### Basic Principles", "",
                   "- Prioritize reusing existing configuration rather than reinventing roles.",
                   "- Prioritize minimal changes rather than large-scale refactoring.",
                   "- Prioritize respecting project constraints rather than unilaterally overturning existing decisions.",
                   "- Prioritize collaborative complementary capabilities rather than a single Agent handling all tasks.",
                   "", "#### Note", "",
                   "Unless task complexity is high, prefer single-Agent mode. Enable multi-Agent collaboration only when specialized division of work is needed."]
    if v['commands']:
        lines += ["", "## Slash Commands"]
        for c in v['commands']: lines.append(f"- `/{c}` — {c} workflow")
    lines += ["", "## Development Workflow", "1. Understand existing code before changes",
              "2. Run tests to verify", "3. Keep changes scoped", "4. Document non-obvious decisions",
              "", "*Generated by claude-config-generator*"]
    return "\n".join(lines) + "\n"


# =============================================================================
# GUI Colors (Catppuccin Mocha)
# =============================================================================

C = {"base": "#1e1e2e", "mantle": "#181825", "crust": "#11111b", "surface0": "#313244",
     "surface1": "#45475a", "surface2": "#585b70", "text": "#cdd6f4", "subtext": "#a6adc8",
     "blue": "#89b4fa", "green": "#a6e3a1", "yellow": "#f9e2af", "red": "#f38ba8",
     "lavender": "#b4befe", "teal": "#94e2d5"}


# =============================================================================
# Main Application
# =============================================================================

class ClaudeConfigWizard(Tk):
    def __init__(self):
        super().__init__()
        self.title("Claude Config Generator")
        self.minsize(860, 640)
        self.geometry("900x680")
        self.configure(bg=C["base"])

        self.config = {}
        self.current_preset = None

        # Container
        self.container = Frame(self, bg=C["base"])
        self.container.pack(fill="both", expand=True)

        # Sidebar
        self.sidebar = Frame(self.container, bg=C["mantle"], width=200)
        self.sidebar.pack(side="left", fill="y")
        self.sidebar.pack_propagate(False)
        self._build_sidebar()

        # Content area
        self.content = Frame(self.container, bg=C["base"])
        self.content.pack(side="left", fill="both", expand=True)

        self.pages = {}
        self.current_page = 0
        self.frames = {}

        self._build_preset_page()
        self._build_config_page()
        self._build_confirm_page()
        self._build_result_page()

        self._show_page(0)

    def _build_sidebar(self):
        top = Frame(self.sidebar, bg=C["mantle"])
        top.pack(fill="x", padx=16, pady=(30, 20))
        Label(top, text="Claude Config\nGenerator", font=("Segoe UI", 15, "bold"),
              fg=C["blue"], bg=C["mantle"], justify="left").pack(anchor="w")

        steps_frame = Frame(self.sidebar, bg=C["mantle"])
        steps_frame.pack(fill="x", padx=16, pady=10)

        self.step_indicators = []
        for i, name in enumerate(["Preset", "Configure", "Confirm", "Result"]):
            row = Frame(steps_frame, bg=C["mantle"], height=40)
            row.pack(fill="x", pady=4)
            row.pack_propagate(False)

            num_lbl = Label(row, text=f"0{i+1}", font=("Segoe UI", 10, "bold"),
                            fg=C["surface2"], bg=C["mantle"], width=3, anchor="w")
            num_lbl.pack(side="left")
            txt_lbl = Label(row, text=name, font=("Segoe UI", 12),
                            fg=C["surface2"], bg=C["mantle"])
            txt_lbl.pack(side="left", padx=8)
            self.step_indicators.append((num_lbl, txt_lbl))

    def _set_step(self, idx):
        for i, (num, txt) in enumerate(self.step_indicators):
            if i == idx:
                num.config(fg=C["blue"])
                txt.config(fg=C["blue"], font=("Segoe UI", 12, "bold"))
            elif i < idx:
                num.config(fg=C["green"])
                txt.config(fg=C["subtext"])
            else:
                num.config(fg=C["surface2"])
                txt.config(fg=C["surface2"])

    def _show_page(self, idx):
        for f in self.frames.values():
            f.pack_forget()
        self.frames[f"page{idx}"].pack(fill="both", expand=True, padx=0, pady=0)
        self._set_step(idx)
        self.current_page = idx

    # ---- button helpers ----
    def _btn(self, parent, text, primary=False, **kw):
        bg = C["blue"] if primary else C["surface0"]
        fg = C["crust"] if primary else C["text"]
        abg = "#74c7ec" if primary else C["surface1"]
        btn = Button(parent, text=text, bg=bg, fg=fg, font=("Segoe UI", 12, "bold"),
                     relief="flat", bd=0, padx=24, pady=8, cursor="hand2",
                     activebackground=abg, activeforeground=fg, **kw)
        btn.bind("<Enter>", lambda e, b=btn, c=abg, f=fg: b.config(bg=c, fg=f))
        btn.bind("<Leave>", lambda e, b=btn, c=bg, f=fg: b.config(bg=c, fg=f))
        return btn

    def _label(self, parent, text, size=12, bold=False, fg=None, bg=None, **kw):
        f = ("Segoe UI", size, "bold") if bold else ("Segoe UI", size)
        return Label(parent, text=text, font=f, fg=fg or C["text"], bg=bg or C["base"], **kw)

    def _entry(self, parent, default="", **kw):
        v = StringVar(value=default)
        e = Entry(parent, textvariable=v, font=("Segoe UI", 12), bg=C["surface0"],
                  fg=C["text"], insertbackground=C["text"], relief="flat", bd=0, **kw)
        e.config(highlightthickness=1, highlightbackground=C["surface1"],
                 highlightcolor=C["blue"])
        return e, v

    def _combo(self, parent, options, default=None):
        v = StringVar(value=default or options[0])
        cb = ttk.Combobox(parent, textvariable=v, values=options, state="readonly",
                          font=("Segoe UI", 11))
        return cb, v

    def _checkbox(self, parent, text, checked=True):
        v = BooleanVar(value=checked)
        cb = Checkbutton(parent, text=text, variable=v, font=("Segoe UI", 11),
                         bg=C["base"], fg=C["text"], selectcolor=C["surface0"],
                         activebackground=C["base"], activeforeground=C["blue"],
                         cursor="hand2")
        return cb, v

    # ========== PAGE 0: Preset ==========
    def _build_preset_page(self):
        page = Frame(self.content, bg=C["base"])
        self.frames["page0"] = page

        pad = Frame(page, bg=C["base"])
        pad.pack(fill="both", expand=True, padx=50, pady=40)

        self._label(pad, "Choose Your Project Preset", size=20, bold=True).pack(anchor="w")
        self._label(pad, "Select a preset to quickly scaffold configuration for your project.",
                    size=12, fg=C["subtext"]).pack(anchor="w", pady=(4, 24))

        presets = [("fullstack", "Fullstack", "Frontend + Backend · All agents · Review, Test, Deploy"),
                   ("backend", "Backend", "API / Service · Code Reviewer, Debugger, Architect"),
                   ("cli-tool", "CLI Tool", "CLI scripts · Code Reviewer, Debugger, Tester")]

        self.preset_btns = {}
        self._selected_preset = StringVar(value="fullstack")

        for key, name, desc in presets:
            btn_frame = Frame(pad, bg=C["mantle"], bd=0, relief="flat", cursor="hand2")
            btn_frame.pack(fill="x", pady=6)
            # border via highlight
            btn_frame.config(highlightthickness=2, highlightbackground=C["surface1"])

            inner = Frame(btn_frame, bg=C["mantle"])
            inner.pack(fill="both", expand=True, padx=18, pady=14)
            self._label(inner, name, size=15, bold=True, bg=C["mantle"]).pack(anchor="w")
            self._label(inner, desc, size=11, fg=C["subtext"], bg=C["mantle"]).pack(anchor="w")

            for w in [btn_frame, inner] + list(inner.winfo_children()):
                w.bind("<Button-1>", lambda e, k=key: self._select_preset(k))

            self.preset_btns[key] = btn_frame

        self._select_preset("fullstack")

        Frame(pad, bg=C["base"], height=20).pack()
        self._btn(pad, "Next: Configure  →", primary=True,
                  command=self._go_config).pack(anchor="e")

    def _select_preset(self, key):
        self._selected_preset.set(key)
        for k, f in self.preset_btns.items():
            f.config(highlightbackground=C["blue"] if k == key else C["surface1"],
                     highlightthickness=2 if k == key else 1)

    # ========== PAGE 1: Config ==========
    def _build_config_page(self):
        page = Frame(self.content, bg=C["base"])
        self.frames["page1"] = page

        canvas = _create_scrollable(page)

        pad = Frame(canvas, bg=C["base"])
        canvas.create_window((0, 0), window=pad, anchor="nw", width=640)

        self._label(pad, "Project Configuration", size=20, bold=True).pack(anchor="w", pady=(30, 4))
        self._label(pad, "Configure your project settings.", size=12, fg=C["subtext"]).pack(anchor="w", pady=(0, 20))

        # Form fields
        self._label(pad, "Project Name", bold=True, size=11, fg=C["subtext"]).pack(anchor="w")
        self.cfg_project_name, self.cfg_project_name_v = self._entry(pad, Path.cwd().name)
        self.cfg_project_name.pack(fill="x", pady=(2, 14))

        self._label(pad, "Primary Language", bold=True, size=11, fg=C["subtext"]).pack(anchor="w")
        self.cfg_language, self.cfg_language_v = self._combo(pad, LANGUAGES, "JavaScript")
        self.cfg_language.pack(fill="x", pady=(2, 14))

        self._label(pad, "Project Type", bold=True, size=11, fg=C["subtext"]).pack(anchor="w")
        self.cfg_project_type, self.cfg_project_type_v = self._combo(pad, list(PROJECT_TYPES.keys()), "Fullstack application")
        self.cfg_project_type.pack(fill="x", pady=(2, 14))

        self._label(pad, "Default Claude Model", bold=True, size=11, fg=C["subtext"]).pack(anchor="w")
        self.cfg_model, self.cfg_model_v = self._combo(pad, list(MODELS.keys()), "Sonnet 4.6 (balanced)")
        self.cfg_model.pack(fill="x", pady=(2, 14))

        # Agents group
        agents_frame = Frame(pad, bg=C["mantle"], highlightthickness=1, highlightbackground=C["surface1"])
        agents_frame.pack(fill="x", pady=8)
        self._label(agents_frame, "  Agent Modes", bold=True, size=11, fg=C["blue"], bg=C["mantle"]).pack(anchor="w", pady=(8, 4))
        self.cfg_agent_cbs = {}
        self.cfg_agent_vars = {}
        for ak, an in [("code-reviewer","Code Reviewer"),("debugger","Debugger"),("architect","Architect"),("tester","Tester")]:
            cb, v = self._checkbox(agents_frame, f"  {an}", True)
            cb.pack(anchor="w", padx=16, pady=2)
            cb.config(bg=C["mantle"], activebackground=C["mantle"])
            self.cfg_agent_cbs[ak] = cb
            self.cfg_agent_vars[ak] = v

        # Commands group
        cmd_frame = Frame(pad, bg=C["mantle"], highlightthickness=1, highlightbackground=C["surface1"])
        cmd_frame.pack(fill="x", pady=8)
        self._label(cmd_frame, "  Custom Commands", bold=True, size=11, fg=C["blue"], bg=C["mantle"]).pack(anchor="w", pady=(8, 4))
        self.cfg_cmd_cbs = {}
        self.cfg_cmd_vars = {}
        for ck, cn, cd in [("review","Review",True),("test","Test",True),("deploy","Deploy",False)]:
            cb, v = self._checkbox(cmd_frame, f"  {cn}", cd)
            cb.pack(anchor="w", padx=16, pady=2)
            cb.config(bg=C["mantle"], activebackground=C["mantle"])
            self.cfg_cmd_cbs[ck] = cb
            self.cfg_cmd_vars[ck] = v

        # Hooks
        self.cfg_hooks, self.cfg_hooks_v = self._checkbox(pad, "Enable hooks", True)
        self.cfg_hooks.pack(anchor="w", pady=(12, 8))

        self._label(pad, "Overwrite Strategy", bold=True, size=11, fg=C["subtext"]).pack(anchor="w")
        self.cfg_overwrite, self.cfg_overwrite_v = self._combo(pad, list(OVERWRITE_POLICIES.keys()), "Ask before overwriting")
        self.cfg_overwrite.pack(fill="x", pady=(2, 14))

        self._label(pad, "Target Directory", bold=True, size=11, fg=C["subtext"]).pack(anchor="w")
        dir_row = Frame(pad, bg=C["base"])
        dir_row.pack(fill="x", pady=(2, 14))
        self.cfg_target_dir, self.cfg_target_dir_v = self._entry(pad, str(Path.cwd().resolve()))
        self.cfg_target_dir.pack(in_=dir_row, side="left", fill="x", expand=True)
        Button(dir_row, text="Browse", bg=C["surface0"], fg=C["text"], font=("Segoe UI", 10),
               relief="flat", padx=14, cursor="hand2", activebackground=C["surface1"],
               command=self._browse_dir).pack(side="left", padx=8)

        # Nav buttons
        nav = Frame(pad, bg=C["base"])
        nav.pack(fill="x", pady=(24, 30))
        self._btn(nav, "← Back", command=lambda: self._show_page(0)).pack(side="left")
        self._btn(nav, "Next: Review  →", primary=True, command=self._go_confirm).pack(side="right")

        # Update scroll region after all widgets are placed
        def _update_scroll(event=None):
            canvas.config(scrollregion=canvas.bbox("all"))
        pad.bind("<Configure>", _update_scroll)

    def _browse_dir(self):
        d = filedialog.askdirectory(title="Select Project Directory")
        if d:
            self.cfg_target_dir_v.set(d)

    def apply_preset_to_form(self, key):
        info = PRESET_CONFIGS.get(key, {})
        if not info: return
        # project type
        pt_map = {"fullstack": "Fullstack application", "backend": "Backend service / API", "cli-tool": "CLI tool"}
        self.cfg_project_type_v.set(pt_map.get(key, "Fullstack application"))
        # agents
        for ak, v in self.cfg_agent_vars.items():
            v.set(ak in info.get("agents", []))
        # commands
        for ck, v in self.cfg_cmd_vars.items():
            v.set(ck in info.get("commands", []))
        # hooks
        self.cfg_hooks_v.set(key != "cli-tool")

    def _go_config(self):
        self.current_preset = self._selected_preset.get()
        self.apply_preset_to_form(self.current_preset)
        self._show_page(1)

    def _collect_config(self):
        return {
            "projectName": self.cfg_project_name_v.get().strip() or "my-project",
            "language": self.cfg_language_v.get(),
            "projectType": PROJECT_TYPES[self.cfg_project_type_v.get()],
            "defaultModel": MODELS[self.cfg_model_v.get()],
            "agents": [k for k, v in self.cfg_agent_vars.items() if v.get()],
            "commands": [k for k, v in self.cfg_cmd_vars.items() if v.get()],
            "enableHooks": self.cfg_hooks_v.get(),
            "overwrite": OVERWRITE_POLICIES[self.cfg_overwrite_v.get()],
            "targetDir": self.cfg_target_dir_v.get().strip(),
        }

    def _go_confirm(self):
        c = self._collect_config()
        if not c["projectName"]:
            messagebox.showwarning("Validation Error", "Project name cannot be empty.")
            return
        self.config = c
        self._render_confirm()
        self._show_page(2)

    # ========== PAGE 2: Confirm ==========
    def _build_confirm_page(self):
        page = Frame(self.content, bg=C["base"])
        self.frames["page2"] = page
        canvas = _create_scrollable(page)
        self.confirm_pad = Frame(canvas, bg=C["base"])
        canvas.create_window((0, 0), window=self.confirm_pad, anchor="nw", width=640)
        self.confirm_pad.bind("<Configure>", lambda e: canvas.config(scrollregion=canvas.bbox("all")))

    def _render_confirm(self):
        for w in self.confirm_pad.winfo_children():
            w.destroy()

        self._label(self.confirm_pad, "Review Configuration", size=20, bold=True).pack(anchor="w", pady=(30, 4))
        self._label(self.confirm_pad, "Review your selections before generating.",
                    size=12, fg=C["subtext"]).pack(anchor="w", pady=(0, 16))

        c = self.config
        items = [
            ("Preset", self.current_preset),
            ("Project Name", c["projectName"]),
            ("Language", c["language"]),
            ("Project Type", c["projectType"]),
            ("Default Model", c["defaultModel"]),
            ("Agents", ", ".join(c["agents"]) or "None"),
            ("Commands", ", ".join(c["commands"]) or "None"),
            ("Hooks", "Enabled" if c["enableHooks"] else "Disabled"),
            ("Overwrite", c["overwrite"]),
            ("Target Directory", c["targetDir"]),
        ]

        for label, value in items:
            row = Frame(self.confirm_pad, bg=C["mantle"])
            row.pack(fill="x", pady=3, ipady=6)
            self._label(row, f"  {label}", size=12, bold=True, fg=C["subtext"], bg=C["mantle"]).pack(side="left", padx=12)
            self._label(row, str(value), size=12, fg=C["text"], bg=C["mantle"]).pack(side="left", padx=8)

        # Check existing .claude
        claude_path = Path(c["targetDir"]) / ".claude"
        if claude_path.exists():
            self._label(self.confirm_pad, f"⚠ .claude/ already exists at {c['targetDir']}",
                        size=11, fg=C["yellow"]).pack(anchor="w", pady=(12, 0))

        nav = Frame(self.confirm_pad, bg=C["base"])
        nav.pack(fill="x", pady=(24, 30))
        self._btn(nav, "← Back", command=lambda: self._show_page(1)).pack(side="left")
        self._btn(nav, "Generate Configuration", primary=True, command=self._do_generate).pack(side="right")

    # ========== PAGE 3: Result ==========
    def _build_result_page(self):
        page = Frame(self.content, bg=C["base"])
        self.frames["page3"] = page
        self.result_pad = Frame(page, bg=C["base"])
        self.result_pad.pack(fill="both", expand=True, padx=50, pady=40)

    def _do_generate(self):
        c = self.config
        target_dir = c["targetDir"]
        claude_dir = Path(target_dir) / ".claude"
        overwrite = c["overwrite"]
        backup_path = None

        if claude_dir.exists():
            if overwrite == "no":
                self._show_error(f"The directory {claude_dir} already exists.\nOverwrite is set to 'Never'. Aborted.")
                return
            if overwrite == "ask":
                if not messagebox.askyesno("Overwrite?", f"{claude_dir} already exists.\nOverwrite?"):
                    return
                backup_path = backup_directory(claude_dir)
            elif overwrite == "yes":
                backup_path = backup_directory(claude_dir)

        try:
            files = generate_config(
                target_dir=target_dir, preset=self.current_preset,
                project_name=c["projectName"], language=c["language"],
                project_type=c["projectType"], default_model=c["defaultModel"],
                agents=c["agents"], commands=c["commands"],
                include_claude_md=True, force=False,
            )
            self._show_result(files, target_dir, backup_path)
        except Exception as e:
            self._show_error(str(e))
        self._show_page(3)

    def _show_result(self, files, target_dir, backup_path):
        for w in self.result_pad.winfo_children():
            w.destroy()

        self._label(self.result_pad, "Configuration Generated!", size=20, bold=True,
                    fg=C["green"]).pack(anchor="w", pady=(0, 4))
        self._label(self.result_pad, f"Files created in {Path(target_dir)/'.claude'}:",
                    size=12, fg=C["subtext"]).pack(anchor="w", pady=(0, 16))

        files_frame = Frame(self.result_pad, bg=C["mantle"])
        files_frame.pack(fill="x", pady=4)
        for f in files:
            self._label(files_frame, f"    {f}", size=12, fg=C["green"],
                        bg=C["mantle"]).pack(anchor="w", padx=16, pady=3)

        if backup_path:
            self._label(self.result_pad, f"Previous config backed up to:\n{backup_path}",
                        size=11, fg=C["yellow"]).pack(anchor="w", pady=(16, 0))

        nav = Frame(self.result_pad, bg=C["base"])
        nav.pack(fill="x", pady=(24, 0))
        self._btn(nav, "Start Over", command=self._restart).pack(side="left")
        self._btn(nav, "Exit", primary=True, command=self.destroy).pack(side="right")

    def _show_error(self, msg):
        for w in self.result_pad.winfo_children():
            w.destroy()
        self._label(self.result_pad, "Generation Failed", size=20, bold=True, fg=C["red"]).pack(anchor="w", pady=(0, 16))
        self._label(self.result_pad, msg, size=12, fg=C["red"]).pack(anchor="w")
        nav = Frame(self.result_pad, bg=C["base"])
        nav.pack(fill="x", pady=(24, 0))
        self._btn(nav, "← Back to Config", command=lambda: self._show_page(1)).pack(side="left")
        self._btn(nav, "Exit", primary=True, command=self.destroy).pack(side="right")

    def _restart(self):
        self.config = {}
        self.current_preset = None
        self._show_page(0)


def _create_scrollable(parent):
    """Create a scrollable canvas frame pair."""
    canvas = _tk.Canvas(parent, bg=C["base"], highlightthickness=0, bd=0)
    scrollbar = ttk.Scrollbar(parent, orient="vertical", command=canvas.yview)
    canvas.configure(yscrollcommand=scrollbar.set)
    scrollbar.pack(side="right", fill="y")
    canvas.pack(side="left", fill="both", expand=True)
    return canvas


# Patch for mousewheel scrolling
def _bind_mousewheel(canvas):
    def _on_mousewheel(event):
        canvas.yview_scroll(-1 * (event.delta // 120), "units")
    canvas.bind_all("<MouseWheel>", _on_mousewheel)


def main():
    import tkinter as _tk
    globals()["_tk"] = _tk
    app = ClaudeConfigWizard()
    app.mainloop()


if __name__ == "__main__":
    main()
