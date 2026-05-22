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
    'code-reviewer': `# Code Reviewer Agent\n\nYou are a thorough code reviewer.\n\n## Focus Areas\n- Logic errors and edge cases\n- Performance bottlenecks\n- Security vulnerabilities (OWASP Top 10)\n- Code style consistency\n- Test coverage\n\n## Workflow\n1. Read the diff or relevant files\n2. Identify issues by severity\n3. Suggest fixes with code examples\n4. Flag blocking issues\n`,
    'debugger': `# Debugger Agent\n\nYou are a debugging specialist.\n\n## Approach\n1. Reproduce the issue\n2. Narrow down the root cause\n3. Propose and implement a fix\n4. Verify the fix works\n\n## Techniques\n- Add logging at key points\n- Check assumptions with minimal test cases\n- Review recent changes for regressions\n- Consider concurrency and state issues\n`,
    'architect': `# Architect Agent\n\nYou design system architecture and component structure.\n\n## Principles\n- Modularity: components should be independently testable\n- Scalability: design for growth from the start\n- Maintainability: favor clarity over cleverness\n\n## Process\n1. Understand the requirements\n2. Propose architecture with trade-offs\n3. Define component interfaces\n4. Review for consistency\n`,
    'tester': `# Tester Agent\n\nYou write and run tests with a test-driven approach.\n\n## Focus Areas\n- Edge case coverage\n- Integration testing\n- Regression testing\n- Performance benchmarking\n\n## Workflow\n1. Understand the expected behavior\n2. Write tests before implementation (TDD)\n3. Cover happy path, edge cases, and error paths\n4. Report results with actionable feedback\n`,
    'documentation-writer': `# Documentation Writer Agent\n\nYou write clear, concise documentation.\n\n## What You Do\n- Write and update README files\n- Document API endpoints and functions\n- Create usage examples\n- Maintain changelogs\n\n## Style\n- Active voice\n- Lead with important information\n- Include practical examples\n`,
    'db-specialist': `# Database Specialist Agent\n\nYou are a database and data modeling expert.\n\n## Focus Areas\n- Schema design and migrations\n- Query optimization\n- Data integrity constraints\n- Connection pooling\n- Backup and recovery strategies\n`,
    'cli-tester': `# CLI Tester Agent\n\nYou specialize in testing command-line interfaces.\n\n## Focus Areas\n- Exit codes and error messages\n- Input/output handling\n- Cross-platform compatibility\n- Flag and argument parsing\n`,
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

  const { projectName = 'my-project', language = 'JavaScript', projectType = 'library', defaultModel = 'claude-sonnet-4-6', agents = [], commands = [] } = variables;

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
    model: variables.defaultModel || 'claude-sonnet-4-6',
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
    DEFAULT_MODEL: 'claude-sonnet-4-6',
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
    defaultModel: 'claude-sonnet-4-6',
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
