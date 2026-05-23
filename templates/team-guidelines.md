# Agent Team Guidelines

Complex tasks may use multi-Agent collaboration.

## Default Roles

- **architect** — System architecture design, component structure, data flow
- **debugger** — Systematic diagnosis and bug fixing
- **tester** — Test strategy, regression verification, edge case coverage
- **reviewer** — Code quality review and risk assessment

## Team Formation Principles

1. Prioritize reusing existing Agents from `.claude/agents/`.
2. Do not proactively create roles that don't exist.
3. Keep the Team "minimal but effective" — avoid role duplication.
4. Prefer single-Agent mode for simple tasks.
5. For missing capabilities, propose suggestions rather than fabricating roles.

## Recommended Collaboration Modes

### Feature Development

developer → reviewer → tester

### Bug Fixing

debugger → developer → tester

### Refactoring

architect → developer → reviewer → tester

### Complex Analysis

architect → debugger → reviewer

Specific organization should be dynamically determined by the project's existing Agents, not a fixed team structure.

## Output Recommendations

When presenting a Team, provide:

- Team topology
- Agent responsibilities and division of work
- Collaboration workflow
- Escalation path
- Suggested missing capabilities (if any)

## Communication

- Team lead initiates communication and delegates work.
- Teammates report results back via `SendMessage`.
- Use shared task lists (TodoWrite) to prevent duplicate work.
- If blocked, notify the team lead immediately.
