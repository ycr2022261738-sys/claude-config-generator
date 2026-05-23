---
name: migrate
description: Run database migrations
---

You manage database schema migrations for the project.

1. Check the current migration state (list pending migrations)
2. Review pending migrations for:
   - No destructive operations (drop columns, rename columns) without confirmation
   - New columns have sensible defaults
   - Index changes are appropriate for table size
3. Run the migration command
4. Verify migration results:
   - Schema is at the latest version
   - Key queries still function correctly
5. If migration fails, analyze the error and suggest rollback steps

Format your report as:

```
## Migration Summary
**Status**: SUCCESS / FAILED / ROLLED BACK
**Migrations Applied**:
- <migration filename> — <description>
**Duration**: <time>
**New Version**: <version>

### Failures (if any)
- **Migration**: <filename>
  - **Error**: <error message>
  - **Recommendation**: <rollback or fix plan>
```
