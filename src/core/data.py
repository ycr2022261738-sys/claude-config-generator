"""Shared data loading from tech-stacks.json.

Provides PRESET_CONFIGS and AGENT_LABELS used by both core builders and UI pages.
"""

import json
from pathlib import Path

_SHARED_DATA_PATH = Path(__file__).resolve().parent.parent.parent / "data" / "tech-stacks.json"

with open(_SHARED_DATA_PATH, "r", encoding="utf-8") as _f:
    _SD = json.load(_f)

PRESET_CONFIGS = {
    k: {"name": v["name"], "agents": v["agents"], "commands": v["commands"]}
    for k, v in _SD["presets"].items()
}

AGENT_LABELS = {
    k: f"{v['zh']} ({v['en']})" for k, v in _SD["agentLabels"].items()
}
