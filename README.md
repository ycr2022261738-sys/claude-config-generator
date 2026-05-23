# claude-config-generator

A lightweight CLI tool that generates `.claude/` configuration directories for [Claude Code](https://claude.ai/code) projects through interactive Q&A.

## Features

Running `npx claude-config-generator init` creates:

- **CLAUDE.md** — Project memory file with tech stack, coding conventions, dev commands, and Agent Teams guide
- **Sub-agents (agents/)** — 14 predefined specialized agents, callable via `@agent-name`
- **Slash commands (commands/)** — 5 preset commands (`/review`, `/test`, `/deploy`, `/lint`, `/migrate`)
- **Local settings (settings.local.json)** — Permissions, hooks, model preferences, environment variables
- **Enhancement files** — Decision log, project boundaries, safety rules, quality profile, ignore rules

## Quick Start

```bash
cd my-project
npx claude-config-generator init                  # Interactive mode
npx claude-config-generator init --preset fullstack --yes  # Non-interactive
npx claude-config-generator init --preset backend --lang zh --yes  # Chinese output
claude                                             # Launch Claude Code
```

## CLI Options

| Option | Description |
|--------|-------------|
| `--preset <name>` | Preset: `fullstack`, `backend`, `cli`, `frontend`, `embedded`, `mobile`, `refactor`, `all`, `custom` |
| `--lang <lang>` | Content language: `zh` (Chinese), `en` (English, default) |
| `-y, --yes` | Non-interactive mode, use preset defaults |
| `-f, --force` | Force overwrite (old files auto-backed up as `.bak.<timestamp>`) |
| `--dry-run` | Preview mode: list files without writing |
| `--help` / `--version` | Help / version info |

## Presets

| Preset | Use Case | Default Agents | Commands |
|--------|----------|---------------|----------|
| `fullstack` | Fullstack web apps | 9 | review, test, deploy |
| `backend` | Backend API services | 6 | review, test, deploy |
| `cli` | CLI tools | 3 | review, test |
| `frontend` | Frontend-only | 7 | review, test, deploy |
| `embedded` | Embedded / IoT | 7 | review, test |
| `mobile` | Mobile apps | 7 | review, test, deploy |
| `refactor` | Code refactoring | 6 | review, test |
| `all` | All agents | 13 | review, test, deploy |
| `custom` | Custom config | Interactive | Interactive |

## Generated Directory Structure

```
.claude/
├── CLAUDE.md                   # Project memory + Agent Teams guide
├── settings.local.json         # Permissions, hooks, env vars
├── decisions.md                # Architecture Decision Record (ADR)
├── project-boundaries.yaml     # Modification constraints
├── safety-rules.md             # Anti-hallucination rules
├── quality-profile.yaml        # Quality profile (prototype/standard/strict)
├── agents/
│   ├── code-reviewer.md        # Code review
│   ├── debugger.md             # Debugging
│   ├── architect.md            # Architecture design
│   ├── tester.md               # Testing
│   ├── frontend-developer.md  # Frontend development
│   ├── backend-developer.md   # Backend development
│   ├── ui-ux-designer.md      # UI/UX design
│   ├── devops-engineer.md     # DevOps
│   ├── database-specialist.md # Database
│   ├── project-coordinator.md # Project coordination
│   ├── documentation-writer.md # Documentation
│   ├── embedded-developer.md  # Embedded development
│   ├── mobile-developer.md    # Mobile development
│   └── cli-tester.md           # CLI testing
└── commands/
    ├── review.md               # /review
    ├── test.md                 # /test
    ├── deploy.md               # /deploy
    ├── lint.md                 # /lint
    └── migrate.md              # /migrate
```

A `.claudeignore` file (context exclusion rules) is also generated at the project root.

## Generated Content

### CLAUDE.md
Auto-loaded by Claude Code at startup. Contains tech stack, project structure, coding conventions, dev commands, Agent Teams usage guide, and references to enhancement files.

### Agents (agents/)
Each agent file defines a role, available tools (Read, Edit, Bash, etc.), and specialized workflows. Invoke in chat via `@agent-name`:

```
@code-reviewer Review the security of src/auth/
@architect Design an architecture for the file upload module
```

### Slash Commands (commands/)
Trigger preset workflows via `/command-name`:

| Command | Function |
|---------|----------|
| `/review` | Review staged changes (correctness, security, performance, edge cases) |
| `/test` | Run test suite and analyze failures |
| `/deploy` | Build, deploy, smoke test, rollback plan |
| `/lint` | Run linter with categorized reporting |
| `/migrate` | Execute and verify database migrations |

### settings.local.json
Configures permissions (allowed/denied tools and command patterns), hooks (PostToolUse auto-lint, Stop session logging), and environment variables (NODE_ENV, DATABASE_URL, etc.).

### Enhancement Files (enabled by default)

| File | Purpose |
|------|---------|
| `decisions.md` | Architecture Decision Record — document technical choices to prevent flip-flopping |
| `project-boundaries.yaml` | Change constraints — limit scope creep and unnecessary refactoring |
| `safety-rules.md` | Anti-hallucination — read before editing, don't invent APIs, prefer minimal changes |
| `quality-profile.yaml` | Quality mode — prototype / standard / strict |
| `.claudeignore` | Exclude node_modules, dist, binaries, etc. from context |

## Build Executable

```bash
npm install
npm run build:exe          # Windows
npm run build:exe:all      # All platforms
# Output in dist/
```

## Development

```bash
npm install
node bin/cli.mjs init --dry-run
npm test
```

## Requirements

- **npx / npm**: Node.js >= 18
- **exe**: Windows x64, no dependencies required

## FAQ

**Q: Will it overwrite an existing `.claude/` directory?**
It prompts for confirmation. Use `--force` to overwrite with auto-backup as `.bak.<timestamp>`.

**Q: How do I preview without writing?**
Use `--dry-run`.

**Q: What's the difference between agents and commands?**
Agents (`@name`) are independent AI roles for multi-turn tasks. Commands (`/name`) are fixed workflow shortcuts.

**Q: Can I manually edit the generated files?**
Yes. All files are plain text — edit anytime.

## License

MIT
