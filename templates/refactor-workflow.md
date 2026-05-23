# Refactor Workflow

This project is a code refactoring project. Follow the workflow below.

## Process

1. **Code Analysis** — @architect analyzes the existing code structure and identifies optimization opportunities
2. **Refactoring Plan** — Define scope, goals, and risks; produce a refactoring proposal
3. **Incremental Execution** — Agents execute refactoring step by step, ensuring tests pass at each step
4. **Code Review** — @code-reviewer reviews all refactoring changes for correctness and standards compliance
5. **Test Verification** — @tester runs the full test suite to ensure no functional regressions
6. **Documentation** — @documentation-writer produces comprehensive documentation after refactoring, including:
   - Before/after comparison
   - Architecture change notes
   - New/modified API documentation
   - Migration guide (if breaking changes exist)
   - Updated usage instructions

## Principles

- Keep external interfaces unchanged (unless there is a compelling reason)
- Each refactoring change should be minimal and testable
- Test pass rate must be equal or higher after refactoring
- All refactoring decisions must be documented in commit messages
