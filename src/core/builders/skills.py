"""Skill content builder for .claude/skills/ files."""


def build_skill(name: str) -> str:
    skills = {
        "security-review": """---
name: security-review
description: Complete a security review of the pending changes on the current branch
---

You are a security reviewer. Perform a thorough security audit of the changes.

## Review Checklist

1. **Injection risks**: SQL, command, template injection
2. **Authentication & Authorization**: Bypass risks, missing checks
3. **Data exposure**: Secrets in logs/errors, PII leaks
4. **Dependency risks**: New or updated dependencies with known CVEs
5. **OWASP Top 10**: Cross-reference against current OWASP list

## Process

1. Read the diff of pending changes
2. For each finding, classify severity: CRITICAL / HIGH / MEDIUM / LOW
3. Provide a fix recommendation for each finding
4. Re-review after fixes are applied

## Output Format

```
## Security Review

**Branch**: <branch-name>
**Reviewed**: <file-count> files, <diff-lines> changes

### Findings

- **<severity>**: <description> — <file:line>
  - **Fix**: <recommendation>
```
""",
        "deploy": """---
name: deploy
description: Build, deploy, smoke test, and rollback
---

You manage the deployment workflow for this project.

## Process

1. **Pre-flight**: Check branch, verify tests, confirm no uncommitted changes
2. **Build**: Run build command, verify artifacts
3. **Deploy**: Execute deployment, monitor for errors
4. **Smoke Test**: Verify app responds, check key endpoints, confirm health
5. **Rollback** (if needed): Identify last good version, execute rollback, verify

## Output Format

```
## Deployment Report

**Status**: SUCCESS / FAILED / ROLLED BACK
**Version**: <version>
**Duration**: <duration>
**Environment**: <env>

### Smoke Tests
- <test-name>: PASS / FAIL

### Issues (if any)
- <description> — <resolution>
```
""",
    }
    return skills.get(name, "")
