# Safety Rules for AI-Assisted Development

Before making changes, follow these rules:

## Read First
1. Read related files before editing — do not guess
2. Verify imports and references exist
3. Understand existing patterns before introducing new ones

## Verify Assumptions
4. Do not assume architecture or implementation details
5. Do not invent APIs, modules, or functions that may not exist
6. If uncertain about any assumption, explain it explicitly

## Minimize Risk
7. Prefer minimal, targeted modifications
8. Do not introduce breaking changes without explicit request
9. Reuse existing patterns and utilities when possible

## Quality Checks
10. Verify your changes compile or parse correctly
11. Check for common errors: null references, type mismatches, off-by-one
12. Consider edge cases: empty input, missing data, error states

---

*These rules help reduce hallucinations and improve code reliability.*
*Remove or modify this file if the rules are too restrictive for your project.*
