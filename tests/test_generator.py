"""Tests for the config generation entry point (generator.py)."""

import json
import tempfile
from pathlib import Path

import pytest

from src.core.generator import backup_directory, generate_config
from src.core.data import PRESET_CONFIGS


# ── backup_directory ─────────────────────────────────────────────────────────


class TestBackupDirectory:
    def test_non_existent_path_returns_none(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "nonexistent"
            result = backup_directory(path)
            assert result is None

    def test_existing_directory_creates_timestamped_backup(self):
        with tempfile.TemporaryDirectory() as tmp:
            claude_dir = Path(tmp) / ".claude"
            claude_dir.mkdir()
            (claude_dir / "settings.json").write_text("{}", encoding="utf-8")

            result = backup_directory(claude_dir)
            assert result is not None

            backup_path = Path(result)
            assert backup_path.name.startswith(".claude.bak.")
            assert (backup_path / "settings.json").exists()
            assert not claude_dir.exists()


# ── generate_config – presets ────────────────────────────────────────────────

PRESETS = list(PRESET_CONFIGS.keys())


class TestGenerateConfigPresets:
    @pytest.mark.parametrize("preset", PRESETS)
    def test_preset_returns_non_empty_file_list(self, preset):
        with tempfile.TemporaryDirectory() as tmp:
            files, _ = generate_config(target_dir=tmp, preset=preset)
            assert len(files) > 0, f"{preset}: file list should be non-empty"

    @pytest.mark.parametrize("preset", PRESETS)
    def test_preset_creates_claude_md(self, preset):
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(target_dir=tmp, preset=preset)
            assert (Path(tmp) / "CLAUDE.md").exists(), f"{preset}: CLAUDE.md missing"

    @pytest.mark.parametrize("preset", PRESETS)
    def test_preset_creates_valid_settings_json(self, preset):
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(target_dir=tmp, preset=preset)
            settings_path = Path(tmp) / ".claude" / "settings.json"
            assert settings_path.exists(), f"{preset}: settings.json missing"
            data = json.loads(settings_path.read_text(encoding="utf-8"))
            assert "model" in data
            assert "permissions" in data
            assert "hooks" in data
            assert "env" in data

    @pytest.mark.parametrize("preset", PRESETS)
    def test_preset_generates_expected_agents(self, preset):
        cfg = PRESET_CONFIGS[preset]
        expected_agents = cfg["agents"]
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(target_dir=tmp, preset=preset)
            agents_dir = Path(tmp) / ".claude" / "agents"
            if expected_agents:
                assert agents_dir.exists(), f"{preset}: agents dir missing"
                actual = sorted(f.stem for f in agents_dir.iterdir())
                expected = sorted(expected_agents)
                assert actual == expected, f"{preset}: agents mismatch"
            else:
                assert not agents_dir.exists(), f"{preset}: agents dir should not exist"

    @pytest.mark.parametrize("preset", PRESETS)
    def test_preset_generates_expected_commands(self, preset):
        cfg = PRESET_CONFIGS[preset]
        expected_commands = cfg["commands"]
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(target_dir=tmp, preset=preset)
            cmds_dir = Path(tmp) / ".claude" / "commands"
            if expected_commands:
                assert cmds_dir.exists(), f"{preset}: commands dir missing"
                actual = sorted(f.stem for f in cmds_dir.iterdir())
                expected = sorted(expected_commands)
                assert actual == expected, f"{preset}: commands mismatch"
            else:
                assert not cmds_dir.exists(), f"{preset}: commands dir should not exist"

    def test_custom_preset_has_no_agents_or_commands(self):
        with tempfile.TemporaryDirectory() as tmp:
            files, _ = generate_config(target_dir=tmp, preset="custom")
            assert ".claude/agents" not in " ".join(files)
            assert ".claude/commands" not in " ".join(files)


# ── generate_config – edge cases ─────────────────────────────────────────────


class TestGenerateConfigEdgeCases:
    def test_empty_project_name_uses_preset_name(self):
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(target_dir=tmp, preset="backend", project_name="")
            content = (Path(tmp) / "CLAUDE.md").read_text(encoding="utf-8")
            assert "backend" in content

    def test_empty_project_name_no_preset_uses_my_project(self):
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(target_dir=tmp, preset="", project_name="")
            content = (Path(tmp) / "CLAUDE.md").read_text(encoding="utf-8")
            assert "my-project" in content

    def test_empty_agents_falls_back_to_preset(self):
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(target_dir=tmp, preset="cli", agents=[])
            agents_dir = Path(tmp) / ".claude" / "agents"
            assert agents_dir.exists()
            expected = sorted(PRESET_CONFIGS["cli"]["agents"])
            actual = sorted(f.stem for f in agents_dir.iterdir())
            assert actual == expected

    def test_empty_commands_falls_back_to_preset(self):
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(target_dir=tmp, preset="cli", commands=[])
            cmds_dir = Path(tmp) / ".claude" / "commands"
            assert cmds_dir.exists()
            expected = sorted(PRESET_CONFIGS["cli"]["commands"])
            actual = sorted(f.stem for f in cmds_dir.iterdir())
            assert actual == expected

    def test_force_false_with_existing_claude_raises(self):
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, ".claude").mkdir()
            with pytest.raises(FileExistsError):
                generate_config(target_dir=tmp, preset="fullstack", force=False)

    def test_force_true_with_existing_claude_succeeds(self):
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, ".claude").mkdir()
            (Path(tmp, ".claude") / "old_file.txt").write_text("data", encoding="utf-8")
            files, _ = generate_config(target_dir=tmp, preset="fullstack", force=True)
            assert len(files) > 0
            assert (Path(tmp) / "CLAUDE.md").exists()

    def test_include_claude_md_false_skips_claude_md(self):
        with tempfile.TemporaryDirectory() as tmp:
            files, _ = generate_config(
                target_dir=tmp, preset="fullstack", include_claude_md=False
            )
            assert "CLAUDE.md" not in files
            assert not (Path(tmp) / "CLAUDE.md").exists()

    def test_include_refactor_workflow_true_creates_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            files, _ = generate_config(
                target_dir=tmp, preset="refactor", include_refactor_workflow=True
            )
            assert ".claude/refactor-workflow.md" in files
            assert (Path(tmp) / ".claude" / "refactor-workflow.md").exists()

    def test_custom_agents_override_preset(self):
        custom_agents = ["code-reviewer", "tester"]
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(
                target_dir=tmp, preset="fullstack", agents=custom_agents
            )
            agents_dir = Path(tmp) / ".claude" / "agents"
            actual = sorted(f.stem for f in agents_dir.iterdir())
            assert actual == sorted(custom_agents)

    def test_custom_commands_override_preset(self):
        custom_commands = ["deploy"]
        with tempfile.TemporaryDirectory() as tmp:
            generate_config(
                target_dir=tmp, preset="fullstack", commands=custom_commands
            )
            cmds_dir = Path(tmp) / ".claude" / "commands"
            actual = sorted(f.stem for f in cmds_dir.iterdir())
            assert actual == sorted(custom_commands)

    def test_claude_local_md_always_created(self):
        with tempfile.TemporaryDirectory() as tmp:
            files, _ = generate_config(target_dir=tmp, preset="fullstack")
            assert "CLAUDE.local.md" in files
            assert (Path(tmp) / "CLAUDE.local.md").exists()

    def test_rules_always_created(self):
        with tempfile.TemporaryDirectory() as tmp:
            files, _ = generate_config(target_dir=tmp, preset="fullstack")
            assert ".claude/rules/code-style.md" in files
            assert ".claude/rules/testing.md" in files
            assert ".claude/rules/api-conventions.md" in files

    def test_skills_always_created(self):
        with tempfile.TemporaryDirectory() as tmp:
            files, _ = generate_config(target_dir=tmp, preset="fullstack")
            assert ".claude/skills/security-review/SKILL.md" in files
            assert ".claude/skills/deploy/SKILL.md" in files

    def test_include_flags_false_omits_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            files, _ = generate_config(
                target_dir=tmp,
                preset="fullstack",
                include_decision_log=False,
                include_project_boundaries=False,
                include_safety_rules=False,
                include_quality_profile=False,
                include_ignore_rules=False,
                include_team_guidelines=False,
            )
            assert ".claude/decisions.md" not in files
            assert ".claude/project-boundaries.yaml" not in files
            assert ".claude/safety-rules.md" not in files
            assert ".claude/quality-profile.yaml" not in files
            assert ".claudeignore" not in files
            assert ".claude/team-guidelines.md" not in files
