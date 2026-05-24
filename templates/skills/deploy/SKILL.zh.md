---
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
