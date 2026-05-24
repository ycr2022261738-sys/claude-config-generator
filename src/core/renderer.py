"""Template rendering engine.

Provides render_template() for {{VAR}} substitution with {{#IF}} conditional blocks,
and load_template() for loading template files with language variants.
"""

import re
from pathlib import Path
from typing import Optional

TEMPLATES_DIR = Path(__file__).resolve().parent.parent.parent / "templates"


def render_template(content: str, variables: dict) -> str:
    """Replace {{VAR}} placeholders with values from variables dict.

    Supports {{#IF VAR}}...{{/IF}} conditional blocks that render the inner
    content only when VAR is truthy (not None, False, or empty string).
    """

    def _replace_if(match):
        var_name = match.group(1)
        inner = match.group(2)
        value = variables.get(var_name)
        if value is not None and value is not False and value != "":
            return inner
        return ""

    content = re.sub(r"\{\{#IF\s+(\w+)\}\}([\s\S]*?)\{\{\/IF\}\}", _replace_if, content)

    def _replace_var(match):
        var_name = match.group(1)
        if var_name in variables:
            value = variables[var_name]
            return str(value) if value is not None else ""
        return match.group(0)

    content = re.sub(r"\{\{(\w+)\}\}", _replace_var, content)

    unresolved = re.findall(r"\{\{[\w\s#/]+\}\}", content)
    if unresolved:
        raise ValueError(f"Unresolved template placeholders: {', '.join(unresolved)}")

    return content


def load_template(name: str, lang: str = "zh") -> Optional[str]:
    """Load a template file, trying the language variant first.

    When lang='zh', tries ``name.zh.md`` before ``name.md``.
    Returns None if no template file is found.
    """
    candidates = []
    if lang == "zh":
        zh_name = re.sub(r"(\.[^.]+)$", r".zh\1", name)
        candidates.append(TEMPLATES_DIR / zh_name)
    candidates.append(TEMPLATES_DIR / name)

    for path in candidates:
        if path.exists():
            return path.read_text(encoding="utf-8")
    return None
