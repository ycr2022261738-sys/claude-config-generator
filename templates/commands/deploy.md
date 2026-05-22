---
name: deploy
description: Deploy the project
---

Deploy the project to the target environment.

## Pre-deployment Checklist

1. **Build verification** — Run the build command and confirm it succeeds: `{{BUILD_COMMAND}}`
2. **Test suite** — Run all tests and confirm they pass: `{{TEST_COMMAND}}`
3. **Lint check** — Run the linter and fix any issues: `{{LINT_COMMAND}}`
4. **Version bump** — Confirm the version has been updated if needed
5. **Changelog** — Verify the changelog reflects recent changes

## Deployment Steps

1. Check the current branch is the release branch
2. Verify there are no uncommitted changes
3. Run the build step
4. Execute the deployment command: `{{DEPLOY_COMMAND}}`
5. Verify the deployment succeeded by checking the health endpoint

## Rollback Plan

If the deployment fails or causes issues:

1. Identify the previous stable version
2. Revert to that version: `{{ROLLBACK_COMMAND}}`
3. Verify the rollback was successful

## Post-deployment Verification

- Check the application health endpoint
- Verify key functionality works in the deployed environment
- Monitor error rates and performance metrics for 5 minutes after deploy

Format your report as:

```
## Deploy Summary
**Environment**: {{DEPLOY_ENVIRONMENT}}
**Version**: {{DEPLOY_VERSION}}
**Status**: SUCCESS / FAILED / ROLLED_BACK
**Duration**: <time>
**Health Check**: PASS / FAIL
**Notes**: <any observations>
```
