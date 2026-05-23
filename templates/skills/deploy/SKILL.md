---
name: deploy
description: Build, deploy, smoke test, and rollback
---

You manage the deployment workflow for this project.

## Process

1. **Pre-flight**
   - Check branch is up to date with main
   - Verify all tests pass
   - Confirm no uncommitted changes

2. **Build**
   - Run the project build command
   - Verify build artifacts are correct

3. **Deploy**
   - Execute the deployment command/script
   - Monitor for errors during rollout

4. **Smoke Test**
   - Verify the deployed application responds
   - Check key endpoints/pages
   - Confirm health checks pass

5. **Rollback** (if needed)
   - Identify the last known good version
   - Execute the rollback procedure
   - Verify rollback success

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
