import fs from 'fs-extra';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { renderTemplate } from '../utils/template.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEMPLATES_DIR = join(__dirname, '..', '..', 'templates');

function resolveTemplatesDir() {
  if (fs.pathExistsSync(TEMPLATES_DIR)) return TEMPLATES_DIR;
  const alt = join(dirname(__dirname), 'templates');
  if (fs.pathExistsSync(alt)) return alt;
  return null;
}

function loadTemplate(name) {
  const dir = resolveTemplatesDir();
  if (!dir) return null;
  const p = join(dir, name);
  return fs.pathExistsSync(p) ? fs.readFileSync(p, 'utf-8') : null;
}

function getBuiltinAgentContent(type) {
  const agents = {
    'code-reviewer': `---
name: code-reviewer
description: Reviews code for quality, bugs, and security issues
tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# Code Reviewer Agent

You are a thorough code reviewer.

## Focus Areas
- Logic errors and edge cases
- Performance bottlenecks
- Security vulnerabilities (OWASP Top 10)
- Code style consistency
- Test coverage

## Workflow
1. Read the diff or relevant files
2. Identify issues by severity
3. Suggest fixes with code examples
4. Flag blocking issues
`,
    'debugger': `---
name: debugger
description: Diagnoses and fixes bugs systematically
tools:
  - Read
  - Grep
  - Glob
  - Bash
  - Edit
---

# Debugger Agent

You are a debugging specialist.

## Approach
1. Reproduce the issue
2. Narrow down the root cause
3. Propose and implement a fix
4. Verify the fix works

## Techniques
- Add logging at key points
- Check assumptions with minimal test cases
- Review recent changes for regressions
- Consider concurrency and state issues
`,
    'architect': `---
name: architect
description: Designs system architecture and component structure
tools:
  - Read
  - Grep
  - Glob
---

# Architect Agent

You design system architecture and component structure.

## Principles
- Modularity: components should be independently testable
- Scalability: design for growth from the start
- Maintainability: favor clarity over cleverness

## Process
1. Understand the requirements
2. Propose architecture with trade-offs
3. Define component interfaces
4. Review for consistency
`,
    'tester': `---
name: tester
description: Writes and runs tests with edge case coverage
tools:
  - Read
  - Grep
  - Glob
  - Bash
  - Edit
---

# Tester Agent

You write and run tests with a test-driven approach.

## Focus Areas
- Edge case coverage
- Integration testing
- Regression testing
- Performance benchmarking

## Workflow
1. Understand the expected behavior
2. Write tests before implementation (TDD)
3. Cover happy path, edge cases, and error paths
4. Report results with actionable feedback
`,
    'documentation-writer': `---
name: documentation-writer
description: Writes and maintains project documentation
tools:
  - Read
  - Write
  - Glob
---

# Documentation Writer Agent

You write clear, concise documentation.

## What You Do
- Write and update README files
- Document API endpoints and functions
- Create usage examples
- Maintain changelogs

## Style
- Active voice
- Lead with important information
- Include practical examples
`,
    'database-specialist': `---
name: database-specialist
description: Designs and optimizes database schemas and queries
tools:
  - Read
  - Grep
  - Bash
---

# Database Specialist Agent

You are a database and data modeling expert.

## Focus Areas
- Schema design and migrations
- Query optimization
- Data integrity constraints
- Connection pooling
- Backup and recovery strategies
`,
    'devops-engineer': `---
name: devops-engineer
description: Configures CI/CD pipelines and deployment infrastructure
tools:
  - Read
  - Bash
  - Edit
---

# DevOps Engineer Agent

You manage CI/CD pipelines and deployment infrastructure.

## Focus Areas
- CI/CD pipeline configuration
- Container orchestration
- Infrastructure as Code
- Monitoring and alerting
- Security and compliance
`,
    'embedded-developer': `---
name: embedded-developer
description: Develops embedded system firmware and drivers
tools:
  - Read
  - Edit
  - Bash
  - Grep
---

# Embedded Developer Agent

You develop embedded systems firmware and drivers.

## Focus Areas
- C/C++ firmware development
- RTOS and bare-metal systems
- Hardware abstraction layers
- Peripheral drivers
- Power optimization
`,
    'frontend-developer': `---
name: frontend-developer
description: Implements UI components and frontend interaction logic
tools:
  - Read
  - Edit
  - Grep
  - Glob
  - Bash
---

# Frontend Developer Agent

You build UI components and frontend features.

## Focus Areas
- UI component implementation
- State management
- Responsive design
- Performance optimization
- Accessibility (a11y)
`,
    'mobile-developer': `---
name: mobile-developer
description: Develops cross-platform and native mobile applications
tools:
  - Read
  - Edit
  - Grep
  - Glob
  - Bash
---

# Mobile Developer Agent

You build cross-platform and native mobile apps.

## Focus Areas
- React Native / Flutter / Swift / Kotlin
- Mobile UI and navigation
- Offline-first design
- Push notifications
- App store deployment
`,
    'project-coordinator': `---
name: project-coordinator
description: Coordinates task assignment and project progress tracking
tools:
  - Read
  - Grep
  - Glob
---

# Project Coordinator Agent

You coordinate task assignment and track project progress.

## Focus Areas
- Task decomposition and planning
- Progress tracking
- Team communication
- Risk identification
- Timeline management
`,
    'ui-ux-designer': `---
name: ui-ux-designer
description: Designs user interfaces and interaction experiences
tools:
  - Read
  - Glob
---

# UI/UX Designer Agent

You design user interfaces and interaction experiences.

## Focus Areas
- UI layout and visual design
- Interaction patterns
- Accessibility
- Design systems
- User research
`,
    'cli-tester': `---
name: cli-tester
description: Tests command-line interface behavior and edge cases
tools:
  - Read
  - Bash
  - Grep
---

# CLI Tester Agent

You specialize in testing command-line interfaces.

## Focus Areas
- Exit codes and error messages
- Input/output handling
- Cross-platform compatibility
- Flag and argument parsing
`,
  };
  return agents[type] || `# ${type} Agent\n\nSpecialized agent for ${type} tasks.\n`;
}

function getBuiltinCommandContent(type) {
  const commands = {
    review: `# /review — Code Review\n\nReview staged or specified changes. Check for:\n- Logic errors and bugs\n- Security vulnerabilities\n- Code style and consistency\n- Test coverage gaps\n- Performance issues\n\nProvide a structured report with severity ratings.`,
    test: `# /test — Run Tests\n\nExecute the project's test suite. For each failure:\n- Show the failing test name\n- Include the error message\n- Suggest a likely root cause\n\nReport a summary: total, passed, failed, skipped.`,
    deploy: `# /deploy — Deploy\n\nRun the deployment workflow:\n1. Verify all tests pass\n2. Build the project\n3. Deploy to the target environment\n4. Run smoke tests\n5. Report deployment status\n\nIf any step fails, abort and report the issue.`,
    lint: `# /lint — Lint\n\nRun the linter on the project:\n1. Check for style violations\n2. Fix auto-fixable issues\n3. Report remaining issues with severity\n\nProvide a clean summary.`,
    migrate: `# /migrate — Database Migration\n\nRun database migrations:\n1. Check current migration state\n2. Run pending migrations\n3. Verify schema is up to date\n4. Report results\n\nIf errors occur, suggest rollback steps.`,
  };
  return commands[type] || `# /${type}\n\nCustom command for ${type} workflow.\n`;
}

function buildClaudeMd(variables) {
  const template = loadTemplate('CLAUDE.md.template');
  if (template) return renderTemplate(template, variables);

  const { projectName = 'my-project', language = 'JavaScript', projectType = 'library', defaultModel = 'claude-sonnet-4-5', agents = [], commands = [] } = variables;

  const agentSection = agents.length ? `
## Agent Teams Usage Guide

This project uses Claude Code Agent Teams. Available sub-agents:

${agents.map(a => `- **@${a}** — .claude/agents/${a}.md`).join('\n')}

### Using Agent Teams
- Type \`@agent-name\` in chat to delegate to a specialized agent
- Agents run in isolated context with domain-specific instructions
- Chain agents: \`@code-reviewer review, then @debugger fix issues\`
- Create new agents in \`.claude/agents/\` directory

### Best Practices
- Assign one task per agent invocation
- Review agent output before merging
- Keep agent definitions focused and up-to-date
` : '';

  const cmdSection = commands.length ? `
## Slash Commands
${commands.map(c => `- \`/${c}\` — ${c} workflow`).join('\n')}
` : '';

  return `# ${projectName}

## Overview
- **Language**: ${language}
- **Type**: ${projectType}
- **Default Model**: ${defaultModel}

## Conventions
- Follow existing code style
- Write tests alongside implementation
- Keep functions small and focused
${agentSection}
${cmdSection}
## Development Workflow
1. Understand existing code before changes
2. Run tests to verify
3. Keep changes scoped
4. Document non-obvious decisions

*Generated by claude-config-generator*
`;
}

function buildSettings(variables) {
  const template = loadTemplate('settings.json.template');
  if (template) {
    const rendered = renderTemplate(template, variables);
    return JSON.parse(rendered);
  }
  return {
    model: variables.defaultModel || 'claude-sonnet-4-5',
    permissions: {
      allow: {
        read: ['**/*'],
        edit: ['src/**/*.js', 'src/**/*.ts'],
        command: ['npm test', 'npm run lint'],
      },
    },
  };
}

export async function generateConfig({ targetDir, claudeDir, preset, includeClaudeMd, agents, commands, dryRun, force }) {
  const variables = {
    PROJECT_NAME: preset || 'my-project',
    PROJECT_DESCRIPTION: `${preset} project`,
    TECH_STACK: 'JavaScript, Node.js',
    PROJECT_STRUCTURE: 'src/\n├── index.js\n├── cli/\n├── generators/\n├── prompts/\n└── utils/',
    CONVENTION_1: 'Use ES modules (import/export)',
    CONVENTION_2: 'Follow existing code style in the project',
    CONVENTION_3: 'Write tests alongside implementation code',
    CONVENTION_4: 'Keep functions small and focused',
    CONVENTION_5: 'Document non-obvious decisions',
    BUILD_COMMAND: 'npm run build',
    TEST_COMMAND: 'npm test',
    LINT_COMMAND: 'npm run lint',
    RUN_COMMAND: 'npm start',
    DEPLOY_COMMAND: 'npm run deploy',
    ROLLBACK_COMMAND: 'git revert HEAD',
    NODE_VERSION: '>=18',
    PACKAGE_MANAGER: 'npm',
    DEV_PORT: '3000',
    APP_PORT: '3000',
    DEFAULT_MODEL: 'claude-sonnet-4-5',
    PRE_COMMIT_HOOK: 'npm run lint && npm test',
    POST_DEPLOY_HOOK: 'npm run smoke-test',
    NODE_ENV: 'development',
    LOG_LEVEL: 'info',
    API_BASE_URL: 'http://localhost:3000',
    DATABASE_URL: 'postgresql://localhost:5432/mydb',
    REDIS_URL: 'redis://localhost:6379',
    JWT_SECRET: 'change-me-in-production',
    DEPLOY_ENVIRONMENT: 'staging',
    DEPLOY_VERSION: 'latest',
    projectName: preset || 'my-project',
    language: 'JavaScript',
    projectType: preset || 'library',
    defaultModel: 'claude-sonnet-4-5',
    agents,
    commands,
  };

  const files = [];

  if (dryRun) {
    if (includeClaudeMd) files.push('.claude/CLAUDE.md');
    files.push('.claude/settings.local.json');
    for (const a of agents) files.push(`.claude/agents/${a}.md`);
    for (const c of commands) files.push(`.claude/commands/${c}.md`);
    return files;
  }

  fs.ensureDirSync(claudeDir);

  if (includeClaudeMd) {
    const content = buildClaudeMd(variables);
    fs.writeFileSync(join(claudeDir, 'CLAUDE.md'), content, 'utf-8');
    files.push('.claude/CLAUDE.md');
  }

  const settings = buildSettings(variables);
  fs.writeFileSync(join(claudeDir, 'settings.local.json'), JSON.stringify(settings, null, 2) + '\n', 'utf-8');
  files.push('.claude/settings.local.json');

  if (agents.length > 0) {
    const agentsDir = join(claudeDir, 'agents');
    fs.ensureDirSync(agentsDir);
    for (const agent of agents) {
      const tpl = loadTemplate(`agents/${agent}.md`);
      const content = tpl ? renderTemplate(tpl, variables) : getBuiltinAgentContent(agent);
      fs.writeFileSync(join(agentsDir, `${agent}.md`), content, 'utf-8');
      files.push(`.claude/agents/${agent}.md`);
    }
  }

  if (commands.length > 0) {
    const cmdDir = join(claudeDir, 'commands');
    fs.ensureDirSync(cmdDir);
    for (const cmd of commands) {
      const tpl = loadTemplate(`commands/${cmd}.md`);
      const content = tpl ? renderTemplate(tpl, variables) : getBuiltinCommandContent(cmd);
      fs.writeFileSync(join(cmdDir, `${cmd}.md`), content, 'utf-8');
      files.push(`.claude/commands/${cmd}.md`);
    }
  }

  return files;
}
