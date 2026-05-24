#!/usr/bin/env python3
"""Check CLAUDE.md config sync status.

Compares the generated .claude/ configuration against what is referenced
in CLAUDE.md and reports any drift (missing files, orphan files, etc.).
"""

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Optional

try:
    from colorama import init, Fore, Style
    init()
except ImportError:
    class _Color:
        def __getattr__(self, _name):
            return ""
    Fore = _Color()
    Style = _Color()


def read_file(path: Path) -> Optional[str]:
    """Read a text file, returning None if it doesn't exist."""
    try:
        return path.read_text(encoding="utf-8")
    except FileNotFoundError:
        return None


def parse_required_context(text: str) -> list[str]:
    """Parse bullet-pointed .claude/ file references from Required Context."""
    refs = []
    in_section = False
    for line in text.splitlines():
        if line.startswith("## Required Context"):
            in_section = True
            continue
        if in_section:
            if line.startswith("## "):
                break
            m = re.match(r"-\s*`(\.claude/.+?)`\s*$", line.strip())
            if m:
                refs.append(m.group(1))
    return refs


def parse_slash_commands(text: str) -> list[str]:
    """Parse slash command names from the Slash Commands section."""
    commands = []
    in_section = False
    for line in text.splitlines():
        if line.startswith("## Slash Commands"):
            in_section = True
            continue
        if in_section:
            if line.startswith("## "):
                break
            m = re.match(r"-\s*`/(.+?)`", line.strip())
            if m:
                commands.append(m.group(1))
    return commands


def is_stub_content(content: str) -> bool:
    """Check if an agent file has minimal/placeholder content."""
    stripped = content.strip()
    if not stripped:
        return True
    lines = [l for l in stripped.splitlines() if l.strip() and not l.strip().startswith("---")]
    # Only frontmatter, no substantive body
    if len(lines) <= 3:
        return True
    # Check for common stub indicators
    body = "\n".join(lines)
    stub_patterns = [
        "TODO:",
        "# agent",
        "description: agent",
    ]
    for pat in stub_patterns:
        if pat in body.lower():
            return True
    return False


def check_required_files(claude_md: str, target: Path) -> list[dict]:
    """Verify files listed in Required Context actually exist."""
    issues = []
    refs = parse_required_context(claude_md)
    claude_dir = target / ".claude"

    for ref in refs:
        path = target / ref
        # Directories like .claude/commands/ and .claude/agents/
        if ref.endswith("/"):
            if not path.is_dir():
                issues.append({
                    "type": "error",
                    "check": "required-dir-missing",
                    "message": f"Required directory referenced in CLAUDE.md not found: {ref}",
                })
        else:
            if not path.is_file():
                # May be a required file that hasn't been generated yet
                if claude_dir.exists():
                    issues.append({
                        "type": "warning",
                        "check": "required-file-missing",
                        "message": f"Required file referenced in CLAUDE.md not found: {ref}",
                    })
                else:
                    issues.append({
                        "type": "error",
                        "check": "required-file-missing",
                        "message": f"Required file referenced in CLAUDE.md not found: {ref} (.claude/ directory missing)",
                    })
    return issues


def check_commands(claude_md: str, target: Path) -> list[dict]:
    """Cross-reference slash commands in CLAUDE.md with .claude/commands/ files."""
    issues = []
    slash_cmds = parse_slash_commands(claude_md)
    commands_dir = target / ".claude" / "commands"

    if not slash_cmds and (not commands_dir.exists() or not any(commands_dir.iterdir())):
        return issues

    existing = set()
    if commands_dir.is_dir():
        existing = {f.stem for f in commands_dir.iterdir() if f.suffix == ".md"}

    # Commands listed in CLAUDE.md but missing a file
    for cmd in slash_cmds:
        if cmd not in existing:
            path_hint = f".claude/commands/{cmd}.md"
            if not commands_dir.exists():
                issues.append({
                    "type": "error",
                    "check": "command-missing-file",
                    "message": f"Command '/{cmd}' is listed in CLAUDE.md but {path_hint} does not exist (commands directory missing)",
                })
            else:
                issues.append({
                    "type": "error",
                    "check": "command-missing-file",
                    "message": f"Command '/{cmd}' is listed in CLAUDE.md but {path_hint} not found",
                })

    # Command files present but not listed in CLAUDE.md
    if commands_dir.is_dir():
        for f in commands_dir.iterdir():
            if f.suffix == ".md" and f.stem not in slash_cmds:
                issues.append({
                    "type": "warning",
                    "check": "command-orphan",
                    "message": f"Command file .claude/commands/{f.name} exists but is not listed in CLAUDE.md slash commands",
                })

    return issues


def check_agents(target: Path) -> list[dict]:
    """Check agent files exist and have meaningful content."""
    issues = []
    agents_dir = target / ".claude" / "agents"

    if not agents_dir.is_dir():
        return issues

    for f in sorted(agents_dir.iterdir()):
        if f.suffix != ".md":
            continue
        content = f.read_text(encoding="utf-8")
        if is_stub_content(content):
            issues.append({
                "type": "warning",
                "check": "agent-stub",
                "message": f"Agent file .claude/agents/{f.name} appears to be a stub (empty or placeholder content)",
            })

    return issues


def check_settings(target: Path) -> list[dict]:
    """Validate .claude/settings.json structure."""
    issues = []
    settings_path = target / ".claude" / "settings.json"

    if not settings_path.is_file():
        issues.append({
            "type": "error",
            "check": "settings-missing",
            "message": ".claude/settings.json does not exist",
        })
        return issues

    content = read_file(settings_path)
    if content is None:
        return issues

    try:
        data = json.loads(content)
    except json.JSONDecodeError as e:
        issues.append({
            "type": "error",
            "check": "settings-invalid-json",
            "message": f".claude/settings.json is not valid JSON: {e}",
        })
        return issues

    if not isinstance(data, dict):
        issues.append({
            "type": "error",
            "check": "settings-not-object",
            "message": ".claude/settings.json must be a JSON object",
        })
        return issues

    # Expected top-level keys
    expected_keys = {"model", "permissions"}
    missing = expected_keys - set(data.keys())
    for key in sorted(missing):
        issues.append({
            "type": "warning",
            "check": "settings-missing-key",
            "message": f".claude/settings.json is missing expected key: '{key}'",
        })

    # Validate model field
    if "model" in data and not isinstance(data["model"], str):
        issues.append({
            "type": "warning",
            "check": "settings-model-type",
            "message": ".claude/settings.json 'model' should be a string",
        })

    # Validate permissions structure
    if "permissions" in data:
        perms = data["permissions"]
        if not isinstance(perms, dict):
            issues.append({
                "type": "warning",
                "check": "settings-permissions-type",
                "message": ".claude/settings.json 'permissions' should be an object",
            })

    # Validate hooks structure
    if "hooks" in data and not isinstance(data["hooks"], dict):
        issues.append({
            "type": "warning",
            "check": "settings-hooks-type",
            "message": ".claude/settings.json 'hooks' should be an object",
        })

    return issues


def report_issues(issues: list[dict], target: Path, json_output: bool) -> int:
    """Print issues and return exit code (0 = clean, 1 = issues found)."""
    errors = [i for i in issues if i["type"] == "error"]
    warnings = [i for i in issues if i["type"] == "warning"]

    if json_output:
        output = {
            "target": str(target),
            "issues_count": len(issues),
            "errors": len(errors),
            "warnings": len(warnings),
            "issues": issues,
        }
        print(json.dumps(output, indent=2, ensure_ascii=False))
        return 1 if issues else 0

    print(f"\n{'=' * 60}")
    print(f"  Config Sync Check: {target.name}")
    print(f"  Directory: {target}")
    print(f"{'=' * 60}")

    if not issues:
        print(f"\n  {Fore.GREEN}No issues found. Config is in sync.{Style.RESET_ALL}")
    else:
        for issue in issues:
            if issue["type"] == "error":
                print(f"  [{Fore.RED}ERROR{Style.RESET_ALL}] {Fore.RED}{issue['message']}{Style.RESET_ALL}")
            else:
                print(f"  [{Fore.YELLOW}WARN{Style.RESET_ALL}]  {Fore.YELLOW}{issue['message']}{Style.RESET_ALL}")

        print(f"\n{'=' * 60}")
        summary = (
            f"  Summary: {len(issues)} issue(s) found "
            f"({Fore.RED}{len(errors)} error(s){Style.RESET_ALL}, "
            f"{Fore.YELLOW}{len(warnings)} warning(s){Style.RESET_ALL})"
        )
        print(summary)

    print(f"{'=' * 60}\n")
    return 1 if errors else 0


def run_checks(target: Path) -> list[dict]:
    """Run all checks and return the combined issue list."""
    issues = []
    claude_md_path = target / "CLAUDE.md"
    claude_md = read_file(claude_md_path)

    if claude_md is None:
        issues.append({
            "type": "error",
            "check": "claude-md-missing",
            "message": "CLAUDE.md not found in target directory",
        })
    else:
        issues.extend(check_required_files(claude_md, target))
        issues.extend(check_commands(claude_md, target))

    issues.extend(check_agents(target))
    issues.extend(check_settings(target))

    return issues


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Check Claude Code configuration sync status"
    )
    parser.add_argument(
        "--dir",
        default=".",
        help="Target project directory (default: current directory)",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Output results as JSON",
    )
    args = parser.parse_args()

    target = Path(args.dir).resolve()
    if not target.is_dir():
        print(f"Error: {target} is not a directory", file=sys.stderr)
        return 1

    issues = run_checks(target)
    return report_issues(issues, target, json_output=args.json)


if __name__ == "__main__":
    sys.exit(main())
