---
name: test
description: Run tests and report results
---

Run the project's test suite and report the results.

1. Determine the test framework and command from the project configuration
2. Run the full test suite: `{{TEST_COMMAND}}`
3. If tests fail:
   - Identify the failing tests and their error messages
   - Analyze the failure patterns (are they related?)
   - Suggest potential fixes
4. Report structured results

Format your report as:

```
## Test Results
**Status**: PASS / FAIL / PARTIAL
**Total**: <count>
**Passed**: <count>
**Failed**: <count>
**Skipped**: <count>
**Duration**: <time>

### Failures
- `<test name>` — `<error message>`
  - Possible cause: <analysis>
  - Suggested fix: <recommendation>

### Coverage Summary
<if available>
```
