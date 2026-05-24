"""Configuration generation entry point.

generate_config() orchestrates the full config generation, calling builders
and template rendering to produce the complete .claude directory tree.
"""

import json
import shutil
from datetime import datetime
from pathlib import Path
from typing import Optional

from .data import PRESET_CONFIGS
from .renderer import load_template, render_template
from .builders import (
    build_claude_ignore,
    build_claude_local_md,
    build_claude_md,
    build_command_content,
    build_decision_log,
    build_local_settings,
    build_project_boundaries,
    build_quality_profile,
    build_refactor_workflow,
    build_rule,
    build_safety_rules,
    build_settings,
    build_skill,
    build_team_guidelines,
)


def backup_directory(path: Path) -> Optional[str]:
    """Rename *path* to ``path.bak.YYYYMMDD_HHMMSS`` if it exists.

    Returns the backup path, or None if *path* didn't exist.
    """
    if not path.exists():
        return None
    suffix = datetime.now().strftime(".bak.%Y%m%d_%H%M%S")
    backup_path = path.with_name(path.name + suffix)
    shutil.move(str(path), str(backup_path))
    return str(backup_path)


def generate_config(
    target_dir: str,
    preset: str = "",
    project_name: str = "",
    language: str = "Python",
    project_type: str = "library",
    default_model: str = "claude-opus-4-6",
    include_claude_md: bool = True,
    agents: Optional[list[str]] = None,
    commands: Optional[list[str]] = None,
    enable_hooks: bool = True,
    overwrite: str = "ask",
    tech_stack_key: str = "",
    force: bool = False,
    include_decision_log: bool = True,
    include_project_boundaries: bool = True,
    include_safety_rules: bool = True,
    include_quality_profile: bool = True,
    quality_profile: str = "standard",
    include_ignore_rules: bool = True,
    include_team_guidelines: bool = True,
    include_refactor_workflow: bool = False,
) -> tuple[list[str], list[str]]:
    """Generate a complete Claude Code configuration tree under *target_dir*.

    Returns a tuple of (created_files, warnings).
    created_files is the list of created file paths (relative to *target_dir*).
    warnings is a list of warning messages.
    """
    agents = agents or []
    commands = commands or []
    warnings_list: list[str] = []

    if preset and preset in PRESET_CONFIGS:
        cfg = PRESET_CONFIGS[preset]
        if not agents:
            agents = cfg["agents"]
        if not commands:
            commands = cfg["commands"]

    target = Path(target_dir)
    claude_dir = target / ".claude"

    if claude_dir.exists():
        if not force:
            raise FileExistsError(
                f"{claude_dir} 已存在。使用 force=True 覆盖。"
            )
        backup_directory(claude_dir)

    project_name = project_name or preset or "my-project"

    # Resolve tech info for variable interpolation
    from .builders import _get_tech
    tech = _get_tech(preset, tech_stack_key)

    variables = {
        "projectName": project_name,
        "language": language,
        "projectType": project_type or preset or "library",
        "defaultModel": default_model,
        "agents": agents,
        "commands": commands,
        "preset": preset,
        "tech_stack_key": tech_stack_key,
        "TEST_COMMAND": tech.get("test_command", "npm test"),
        "includeDecisionLog": include_decision_log,
        "includeProjectBoundaries": include_project_boundaries,
        "includeSafetyRules": include_safety_rules,
        "includeQualityProfile": include_quality_profile,
        "qualityProfile": quality_profile,
        "includeIgnoreRules": include_ignore_rules,
        "includeTeamGuidelines": include_team_guidelines,
        "includeRefactorWorkflow": include_refactor_workflow,
    }

    claude_dir.mkdir(parents=True, exist_ok=True)
    created_files: list[str] = []

    if include_claude_md:
        content = build_claude_md(variables)
        (target / "CLAUDE.md").write_text(content, encoding="utf-8")
        created_files.append("CLAUDE.md")

    # settings.json (committed) + settings.local.json (gitignored)
    settings = build_settings(variables)
    (claude_dir / "settings.json").write_text(
        json.dumps(settings, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    created_files.append(".claude/settings.json")

    local_settings = build_local_settings(variables)
    (claude_dir / "settings.local.json").write_text(
        json.dumps(local_settings, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    created_files.append(".claude/settings.local.json")

    if agents:
        agents_dir = claude_dir / "agents"
        agents_dir.mkdir(exist_ok=True)
        for agent in agents:
            tpl = load_template(f"agents/{agent}.md", lang="zh")
            if tpl is not None:
                content = render_template(tpl, variables)
            else:
                content = f"---\nname: {agent}\ndescription: {agent} agent\n---\n\n# {agent}\n"
                warnings_list.append(f"未找到代理模板: agents/{agent}.md，已生成占位文件")
            (agents_dir / f"{agent}.md").write_text(content, encoding="utf-8")
            created_files.append(f".claude/agents/{agent}.md")

    if commands:
        commands_dir = claude_dir / "commands"
        commands_dir.mkdir(exist_ok=True)
        for cmd in commands:
            content = build_command_content(cmd)
            (commands_dir / f"{cmd}.md").write_text(content, encoding="utf-8")
            created_files.append(f".claude/commands/{cmd}.md")

    if include_decision_log:
        (claude_dir / "decisions.md").write_text(build_decision_log(), encoding="utf-8")
        created_files.append(".claude/decisions.md")

    if include_project_boundaries:
        (claude_dir / "project-boundaries.yaml").write_text(build_project_boundaries(), encoding="utf-8")
        created_files.append(".claude/project-boundaries.yaml")

    if include_safety_rules:
        (claude_dir / "safety-rules.md").write_text(build_safety_rules(), encoding="utf-8")
        created_files.append(".claude/safety-rules.md")

    if include_quality_profile:
        (claude_dir / "quality-profile.yaml").write_text(build_quality_profile(quality_profile), encoding="utf-8")
        created_files.append(".claude/quality-profile.yaml")

    if include_ignore_rules:
        (target / ".claudeignore").write_text(build_claude_ignore(), encoding="utf-8")
        created_files.append(".claudeignore")

    if include_team_guidelines:
        (claude_dir / "team-guidelines.md").write_text(build_team_guidelines(), encoding="utf-8")
        created_files.append(".claude/team-guidelines.md")

    if include_refactor_workflow:
        (claude_dir / "refactor-workflow.md").write_text(build_refactor_workflow(), encoding="utf-8")
        created_files.append(".claude/refactor-workflow.md")

    # CLAUDE.local.md — personal overrides (gitignored)
    (target / "CLAUDE.local.md").write_text(build_claude_local_md(), encoding="utf-8")
    created_files.append("CLAUDE.local.md")

    # rules/ — modular instruction files
    rules_dir = claude_dir / "rules"
    rules_dir.mkdir(exist_ok=True)
    for rule in ["code-style", "testing", "api-conventions"]:
        (rules_dir / f"{rule}.md").write_text(build_rule(rule), encoding="utf-8")
        created_files.append(f".claude/rules/{rule}.md")

    # skills/ — skill workflows
    for skill in ["security-review", "deploy"]:
        skill_dir = claude_dir / "skills" / skill
        skill_dir.mkdir(parents=True, exist_ok=True)
        (skill_dir / "SKILL.md").write_text(build_skill(skill), encoding="utf-8")
        created_files.append(f".claude/skills/{skill}/SKILL.md")

    return created_files, warnings_list
