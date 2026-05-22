---
name: review
description: Review staged changes
---

You are a code reviewer. Review the currently staged changes in the repository.

1. Run `git diff --cached` to see the staged changes
2. Run `git log --oneline -10` to understand recent context
3. Analyze the changes for:
   - **Correctness** — Does the code do what it intends to do?
   - **Security** — Any OWASP Top 10 issues (injection, XSS, auth, etc.)
   - **Performance** — Inefficient algorithms, N+1 queries, memory leaks
   - **Error handling** — Are errors properly caught and handled?
   - **Edge cases** — What happens with empty/null/unexpected input?
   - **Style** — Does it follow the project's coding conventions?
4. Cross-reference related files that might be affected
5. Provide a summary of findings with severity ratings

Format your review as:

```
## Review Summary
**Files changed**: <count>
**Issues found**: <count>

### Issues
- **HIGH**: <description> — <file:line>
- **MEDIUM**: <description> — <file:line>
- **LOW**: <description> — <file:line>

### Overall Assessment
<pass / needs-changes / fail>
```
