"""Settings builders for settings.json and settings.local.json."""

from .tech_stack import _get_tech


def build_settings(variables: dict) -> dict:
    project_name = variables.get("projectName", "my-project")
    default_model = variables.get("defaultModel", "deepseek-v4-pro")
    language = variables.get("language", "python")
    preset = variables.get("preset", "")
    tech_stack_key = variables.get("tech_stack_key", "")
    agents = variables.get("agents", [])

    tech = _get_tech(preset, tech_stack_key)

    edit_patterns = ["src/**/*.py", "src/**/*.js", "src/**/*.ts"]
    if language == "python":
        edit_patterns = ["src/**/*.py", "tests/**/*.py"]
    elif language in ("typescript", "javascript"):
        edit_patterns = ["src/**/*.ts", "src/**/*.tsx", "src/**/*.js"]

    settings = {
        "model": default_model,
        "permissions": {
            "allow": [
                "Read", "Edit", "Glob", "Grep", "Bash", "Write", "NotebookEdit",
            ],
            "deny": [],
            "custom": {
                "bash": {
                    "allow_patterns": [
                        "npm", "node", "git", "curl", "docker",
                    ],
                    "deny_patterns": [
                        "rm -rf /", "rm -rf ~", "> /dev/sda", "mkfs.*", "dd.*",
                    ],
                },
            },
        },
        "hooks": {
            "PostToolUse": [
                {
                    "matcher": "Edit",
                    "hooks": [
                        {
                            "type": "command",
                            "command": f"{tech['lint_command']} --silent",
                            "timeout": 30000,
                        },
                    ],
                },
            ],
            "Stop": [
                {
                    "matcher": "",
                    "hooks": [
                        {
                            "type": "command",
                            "command": f'echo "会话结束 - {project_name} at $(date)" >> .claude/session.log',
                            "timeout": 5000,
                        },
                    ],
                },
            ],
        },
        "env": {
            "NODE_ENV": "development",
            "LOG_LEVEL": "info",
            "APP_PORT": tech["dev_port"],
            "API_BASE_URL": f"http://localhost:{tech['dev_port']}/api",
            "DATABASE_URL": "postgresql://localhost:5432/mydb",
            "REDIS_URL": "redis://localhost:6379",
            "JWT_SECRET": "change-me-in-production",
        },
    }

    if agents:
        settings["agents"] = {agent: {"model": default_model} for agent in agents}

    return settings


def build_local_settings(variables: dict) -> dict:
    """Return settings.local.json content — personal overrides, gitignored."""
    return {
        "env": {
            "NODE_ENV": variables.get("NODE_ENV", "development"),
            "LOG_LEVEL": variables.get("LOG_LEVEL", "info"),
            "APP_PORT": variables.get("APP_PORT", "3000"),
            "API_BASE_URL": variables.get("API_BASE_URL", "http://localhost:3000"),
            "DATABASE_URL": variables.get("DATABASE_URL", "postgresql://localhost:5432/mydb"),
            "REDIS_URL": variables.get("REDIS_URL", "redis://localhost:6379"),
            "JWT_SECRET": variables.get("JWT_SECRET", "change-me-in-production"),
        },
    }
