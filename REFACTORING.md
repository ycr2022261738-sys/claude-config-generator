# Refactoring: Phase 1 and Phase 2

This document covers two phases of refactoring applied to the claude-config-generator project. Phase 1 addresses functional gaps; Phase 2 removes dead code and re-aligns module boundaries.

---

## Phase 1 -- Functional Fixes

### Fix 1: `src/generators/agent-generator.js` AGENT_TEMPLATE_MAP

**Problem**: The map only had 4 entries (code-reviewer, debugger, architect, tester). Nine agent types were missing from the mapping, causing those agents to produce no output when used through the library API.

**Resolution**: Added all 13 agent type mappings to `AGENT_TEMPLATE_MAP`:

- Added entries: frontend-developer, backend-developer, ui-ux-designer, devops-engineer, database-specialist, project-coordinator, documentation-writer, embedded-developer, mobile-developer.
- Added fallback logic: `AGENT_TEMPLATE_MAP[agentName] || \`${agentName}.md\`` ensures unknown agent names still resolve to a reasonable template path.

**Impact**:

- Library API path (`src/index.js` -> `generateAgents()`) now resolves all 13 agent types correctly.
- CLI path was unaffected -- it uses `config-generator.js` -> `getBuiltinAgentContent()`, which had its own complete mapping.

### Fix 2: `qt-app/main.py` _generate() method

**Problem**: The `include_refactor_workflow` parameter was reported as missing from the `generate_config()` call.

**Resolution**: Audited the code. The parameter was already present:

```python
include_refactor_workflow=(self.current_preset == "refactor"),
```

No change was needed.

---

## Phase 2 -- Structural Reorganization

### Rationale

Several modules exported by `src/index.js` were only used by the library API path, with no callers in the CLI or Desktop app. The codebase had accumulated orphan modules and an empty directory. This phase removes dead code and tightens the public API surface.

### Deleted Files (7)

| File | Reason |
|------|--------|
| `src/prompts/index.js` | Orphan module: 0 references. Contained outdated `PRESET_QUESTIONS` (3 of 9 presets), `AGENT_CHOICES` (5 of 13 agents), `COMMAND_CHOICES`. |
| `src/data/` | Empty directory, never populated. |
| `src/generators/agent-generator.js` | Library-only module, used exclusively by `src/index.js`. The CLI path (`bin/cli.cjs`, `src/cli/commands.js` -> `config-generator.js`) uses `getBuiltinAgentContent()` instead. |
| `src/generators/command-generator.js` | Library-only module, same situation as agent-generator. |
| `src/generators/claude-md-generator.js` | Library-only module, same situation. |
| `src/utils/merge.js` | Library-only module providing `shouldOverwrite()` and `mergeConfig()`. Neither CLI nor Desktop app uses it. |
| `tests/merge.test.cjs` | Tests for the deleted `merge.js` module. |

### Updated Files (3)

**`src/index.js`** -- Removed imports and re-exports for the deleted modules. The public API now exports 8 symbols:

- `generateConfig`
- `generateSettings`
- `backupFile`
- `restoreBackup`
- `renderTemplate`
- `renderTemplateFile`
- `getQuestions`
- `getPresetQuestions`

**`tests/generators.test.cjs`** -- Removed 13 tests that exercised the agent generator, command generator, and claude-md generator. Kept the 2 settings-generator tests.

**`tests/run.cjs`** -- Removed "Merge Utility" from `TEST_MODULES` (6 modules reduced to 5).

### Architecture After Refactoring

```
src/
├── index.js                  # Library API entry (8 exports)
├── generators/
│   ├── config-generator.js   # Main config generation (CLI + library)
│   └── settings-generator.js # Settings generation
├── cli/
│   └── commands.js           # ESM CLI commands (interactive flow)
├── utils/
│   ├── backup.js             # File backup/restore
│   └── template.js           # Template rendering engine
└── prompts/
    └── questions.js          # Interactive prompts
bin/
├── cli.cjs                   # CJS CLI (self-contained)
└── cli.mjs                   # ESM CLI wrapper
qt-app/
├── main.py                   # PySide6 Desktop app
└── generator.py              # Python config generator (loads shared JSON)
data/
└── tech-stacks.json          # Shared data hub (single source of truth)
```

### Test Results

| Metric | Before | After |
|--------|--------|-------|
| Test modules | 6 | 5 |
| Passed | N/A | 35 |
| Failed | 7 | 5 (pre-existing, unrelated to refactoring) |

The 5 remaining failures are pre-existing and unrelated to this refactoring.

---

## Migration Guide

If you were using the library API (`src/index.js`) directly:

| Removed export | Replacement |
|----------------|-------------|
| `generateAgents` | Use `generateConfig` with `agents` parameter instead. |
| `generateCommands` | Use `generateConfig` with `commands` parameter instead. |
| `generateClaudeMd` | Use `generateConfig` with `includeClaudeMd: true` instead. |
| `shouldOverwrite` / `mergeConfig` | Removed. No replacement in the library API. |
