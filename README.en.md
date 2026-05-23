# claude-config-generator

A lightweight CLI tool that generates `.claude/` configuration directories for [Claude Code](https://claude.ai/code) projects through interactive Q&A.

## Features

Running `npx claude-config-generator init` creates:

- **CLAUDE.md** — Project memory file with Agent Teams usage guide, coding standards, dev commands, and environment config
- **Sub-agents (agents/)** — Predefined specialized agents (code-reviewer, debugger, architect, tester, etc.)
- **Custom commands (commands/)** — Preset slash commands like `/review`, `/test`, `/deploy`
- **Local settings (settings.local.json)** — Permissions, hooks, model preferences, and environment variables

## Quick Start

```bash
# Enter your project directory
cd my-project

# Run the generator interactively
npx claude-config-generator init

# Or use a preset with auto-confirm
npx claude-config-generator init --preset fullstack --yes
```

Then launch Claude Code:

```bash
claude
```

## Command Options

| Option | Description |
|--------|-------------|
| `init` | Initialize `.claude/` configuration directory |
| `--preset <name>` | Preset template: `fullstack`, `backend`, `cli`, `frontend`, `embedded`, `mobile`, `refactor`, `all`, `custom` |
| `--lang <lang>` | Content language: `zh` (Chinese), `en` (English, default) |
| `-y, --yes` | Non-interactive mode, skip all prompts |
| `-f, --force` | Force overwrite existing files (auto-backup as `.bak`) |
| `--dry-run` | Preview mode: show what would be created without writing |
| `--help` | Show help |
| `--version` | Show version |

## Interactive Workflow

1. **Select language** — Chinese or English
2. **Choose preset** — Fullstack, Backend, CLI, Frontend, Embedded, Mobile, Refactor, All, or Custom
3. **Select agents** — Code Reviewer, Debugger, Architect, Tester, Frontend/Backend Dev, etc.
4. **Choose tech stack** — React, Vue, Node.js, Python, Go, Rust, Java, C, C++, etc.
5. **Select commands** — `/review`, `/test`, `/deploy`
6. **Preview summary** — Review your selections
7. **Confirm** — Generate the `.claude/` directory

## Available Models

- `claude-sonnet-4-6` — Claude Sonnet 4.6 (balanced)
- `claude-opus-4-7` — Claude Opus 4.7 (best quality)
- `claude-haiku-4-5` — Claude Haiku 4.5 (fast)
- `deepseek-v4-pro` — DeepSeek V4 Pro
- `deepseek-v4-flash` — DeepSeek V4 Flash
- `mimo-v2.5-pro` — MiMo V2.5 Pro
- `mimo-v2.5` — MiMo V2.5

## Supported Languages

JavaScript, TypeScript, Python, Go, Rust, C, C++, Java, and more.

## Preset Templates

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
| `custom` | Custom config | 0 | 0 |

## Generated Directory Structure

```
.claude/
├── CLAUDE.md
├── settings.local.json
├── agents/
│   ├── code-reviewer.md
│   ├── debugger.md
│   ├── architect.md
│   ├── tester.md
│   └── ...
└── commands/
    ├── review.md
    ├── test.md
    └── deploy.md
```

## Build Executable

```bash
git clone <repo-url>
cd claude-config-generator
npm install

# Build Windows exe
npm run build:exe

# Build all platforms
npm run build:exe:all
```

## Requirements

- **npx method**: Node.js >= 18
- **exe method**: Windows x64, no dependencies required

## Development

```bash
npm install
node bin/cli.mjs init --dry-run
npm test
```

## License

MIT
