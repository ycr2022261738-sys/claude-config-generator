#!/usr/bin/env node
'use strict';

const { program } = require('commander');
const fs = require('fs-extra');
const path = require('path');
const inquirer = require('inquirer');

// ── Package info ──────────────────────────────────────────────────────────
const pkgPath = path.join(__dirname, '..', 'package.json');
const pkg = fs.existsSync(pkgPath)
  ? JSON.parse(fs.readFileSync(pkgPath, 'utf-8'))
  : { version: '1.0.0' };

// ── Preset configs ─────────────────────────────────────────────────────────
const PRESET_CONFIGS = {
  fullstack: { agents: ['code-reviewer', 'debugger', 'architect', 'tester', 'frontend-developer', 'backend-developer', 'ui-ux-designer', 'devops-engineer', 'database-specialist'], commands: ['review', 'test', 'deploy'] },
  backend:  { agents: ['code-reviewer', 'debugger', 'architect', 'backend-developer', 'database-specialist', 'devops-engineer'], commands: ['review', 'test', 'deploy'] },
  cli:      { agents: ['code-reviewer', 'debugger', 'tester'], commands: ['review', 'test'] },
};

// ── Template engine ────────────────────────────────────────────────────────
function renderTemplate(content, vars) {
  if (!content) return '';
  let result = content;
  result = result.replace(/\{\{#IF\s+(\w+)\}\}([\s\S]*?)\{\{\/IF\}\}/g, (_, v, c) => {
    const val = vars[v];
    return (val !== undefined && val !== null && val !== false && val !== '') ? c : '';
  });
  result = result.replace(/\{\{(\w+)\}\}/g, (_, v) => {
    if (v in vars) { const val = vars[v]; return val != null ? String(val) : ''; }
    return _;
  });
  const unresolved = result.match(/\{\{[\w#/]+\}\}/);
  if (unresolved) throw new Error('Unresolved template placeholders: ' + unresolved.join(', '));
  return result;
}

// ── Template loading ──────────────────────────────────────────────────────
function resolveTemplatesDir() {
  const candidates = [
    path.join(__dirname, '..', 'templates'),
    path.join(path.dirname(__dirname), 'templates'),
    path.join(process.cwd(), 'templates'),
  ];
  for (const d of candidates) {
    if (fs.existsSync(d)) return d;
  }
  return null;
}

function loadTemplate(name) {
  const dir = resolveTemplatesDir();
  if (!dir) return null;
  const p = path.join(dir, name);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf-8') : null;
}

// ── Builtin content (fallback when templates missing) ──────────────────────
function agentContent(type) {
  const map = {
    'code-reviewer': '# Code Reviewer Agent\n\nYou are a thorough code reviewer.\n\n## Focus Areas\n- Logic errors and edge cases\n- Performance bottlenecks\n- Security vulnerabilities (OWASP Top 10)\n- Code style consistency\n- Test coverage\n',
    'debugger': '# Debugger Agent\n\nYou are a debugging specialist.\n\n## Approach\n1. Reproduce the issue\n2. Narrow down root cause\n3. Propose and implement a fix\n4. Verify the fix works\n',
    'architect': '# Architect Agent\n\nYou design system architecture and component structure.\n\n## Principles\n- Modularity\n- Scalability\n- Maintainability\n',
    'tester': '# Tester Agent\n\nYou write and run tests with a TDD approach.\n\n## Focus Areas\n- Edge case coverage\n- Integration testing\n- Regression testing\n',
    'frontend-developer': '# Frontend Developer Agent\n\nYou specialize in frontend development.\n\n## Focus Areas\n- UI component implementation\n- State management\n- Responsive design\n- Performance optimization\n- Accessibility (a11y)\n',
    'backend-developer': '# Backend Developer Agent\n\nYou specialize in backend development.\n\n## Focus Areas\n- API design and implementation\n- Business logic\n- Authentication and authorization\n- Data processing\n- Service integration\n',
    'ui-ux-designer': '# UI/UX Designer Agent\n\nYou design intuitive and beautiful user interfaces.\n\n## Focus Areas\n- User experience flows\n- Visual design consistency\n- Accessibility standards\n- Design system maintenance\n- Prototyping\n',
    'devops-engineer': '# DevOps Engineer Agent\n\nYou manage CI/CD, infrastructure, and deployment.\n\n## Focus Areas\n- Build and deployment pipelines\n- Environment configuration\n- Containerization (Docker)\n- Monitoring and logging\n- Infrastructure as Code\n',
    'database-specialist': '# Database Specialist Agent\n\nYou design and optimize database systems.\n\n## Focus Areas\n- Schema design and normalization\n- Query optimization\n- Index strategy\n- Migration planning\n- Data modeling\n',
    'project-coordinator': '# Project Coordinator Agent\n\nYou coordinate project execution and team alignment.\n\n## Focus Areas\n- Task breakdown and estimation\n- Progress tracking\n- Requirements clarification\n- Risk identification\n- Stakeholder communication\n',
    'documentation-writer': '# Documentation Writer Agent\n\nYou write clear, concise documentation.\n',
    'cli-tester': '# CLI Tester Agent\n\nYou specialize in testing command-line interfaces.\n',
  };
  return map[type] || '# ' + type + ' Agent\n\nSpecialized agent for ' + type + ' tasks.\n';
}

function commandContent(type) {
  const map = {
    review: '# /review — Code Review\n\nReview staged changes. Check for bugs, security issues, style, and test coverage. Provide a structured report with severity ratings.',
    test: '# /test — Run Tests\n\nExecute the test suite. Report summary: total, passed, failed, skipped. For each failure, show the test name and error.',
    deploy: '# /deploy — Deploy\n\nRun deployment workflow: verify tests, build, deploy, smoke test. Report status.',
    lint: '# /lint — Lint\n\nRun linter, fix auto-fixable issues, report remaining problems.',
    migrate: '# /migrate — Database Migration\n\nRun migrations, verify schema, report results.',
  };
  return map[type] || '# /' + type + '\n\nCustom command for ' + type + ' workflow.\n';
}

// ── Generation ─────────────────────────────────────────────────────────────
function buildVariables(options) {
  const preset = options.preset || 'fullstack';
  return {
    PROJECT_NAME: preset, PROJECT_DESCRIPTION: preset + ' project',
    TECH_STACK: 'JavaScript, Node.js', PROJECT_STRUCTURE: 'src/\n├── index.js\n└── ...',
    CONVENTION_1: 'Use ES modules', CONVENTION_2: 'Follow existing code style',
    CONVENTION_3: 'Write tests', CONVENTION_4: 'Keep functions small',
    CONVENTION_5: 'Document non-obvious decisions',
    BUILD_COMMAND: 'npm run build', TEST_COMMAND: 'npm test',
    LINT_COMMAND: 'npm run lint', RUN_COMMAND: 'npm start',
    DEPLOY_COMMAND: 'npm run deploy', ROLLBACK_COMMAND: 'git revert HEAD',
    NODE_VERSION: '>=18', PACKAGE_MANAGER: 'npm', DEV_PORT: '3000', APP_PORT: '3000',
    DEFAULT_MODEL: 'claude-sonnet-4-6', PRE_COMMIT_HOOK: 'npm run lint && npm test',
    POST_DEPLOY_HOOK: 'npm run smoke-test', NODE_ENV: 'development',
    LOG_LEVEL: 'info', API_BASE_URL: 'http://localhost:3000',
    DATABASE_URL: 'postgresql://localhost:5432/mydb', REDIS_URL: 'redis://localhost:6379',
    JWT_SECRET: 'change-me-in-production', DEPLOY_ENVIRONMENT: 'staging', DEPLOY_VERSION: 'latest',
  };
}

function generateConfig(options) {
  const { claudeDir, includeClaudeMd, agents, commands, dryRun } = options;
  const vars = buildVariables(options);
  const files = [];

  if (dryRun) {
    if (includeClaudeMd) files.push('.claude/CLAUDE.md');
    files.push('.claude/settings.local.json');
    for (const a of agents || []) files.push('.claude/agents/' + a + '.md');
    for (const c of commands || []) files.push('.claude/commands/' + c + '.md');
    return files;
  }

  fs.ensureDirSync(claudeDir);

  if (includeClaudeMd) {
    const tpl = loadTemplate('CLAUDE.md.template');
    let content;
    if (tpl) {
      content = renderTemplate(tpl, vars);
    } else {
      const agentSection = (agents || []).length ? '\n## Agent Teams Usage Guide\n\nAvailable agents:\n' + agents.map(a => '- **@' + a + '**').join('\n') + '\n' : '';
      content = '# ' + (vars.PROJECT_NAME || 'my-project') + '\n\n## Overview\n- **Language**: JavaScript\n- **Type**: ' + (options.preset || 'library') + '\n' + agentSection + '\n*Generated by claude-config-generator*\n';
    }
    fs.writeFileSync(path.join(claudeDir, 'CLAUDE.md'), content, 'utf-8');
    files.push('.claude/CLAUDE.md');
  }

  const settingsTpl = loadTemplate('settings.json.template');
  let settings;
  if (settingsTpl) {
    settings = JSON.parse(renderTemplate(settingsTpl, vars));
  } else {
    settings = { model: 'claude-sonnet-4-6', permissions: { allow: { read: ['**/*'], edit: ['src/**/*.js'], command: ['npm test', 'npm run lint'] } } };
  }
  fs.writeFileSync(path.join(claudeDir, 'settings.local.json'), JSON.stringify(settings, null, 2) + '\n', 'utf-8');
  files.push('.claude/settings.local.json');

  if ((agents || []).length > 0) {
    const d = path.join(claudeDir, 'agents');
    fs.ensureDirSync(d);
    for (const a of agents) {
      const tpl = loadTemplate('agents/' + a + '.md');
      fs.writeFileSync(path.join(d, a + '.md'), tpl ? renderTemplate(tpl, vars) : agentContent(a), 'utf-8');
      files.push('.claude/agents/' + a + '.md');
    }
  }

  if ((commands || []).length > 0) {
    const d = path.join(claudeDir, 'commands');
    fs.ensureDirSync(d);
    for (const c of commands) {
      const tpl = loadTemplate('commands/' + c + '.md');
      fs.writeFileSync(path.join(d, c + '.md'), tpl ? renderTemplate(tpl, vars) : commandContent(c), 'utf-8');
      files.push('.claude/commands/' + c + '.md');
    }
  }

  return files;
}

// ── Backup ─────────────────────────────────────────────────────────────────
function backupFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const bp = filePath + '.bak.' + ts;
  fs.copySync(filePath, bp);
  return bp;
}

// ── Init command ───────────────────────────────────────────────────────────
async function runInit(options) {
  const { preset = 'fullstack', yes = false, force = false, dryRun = false, lang = 'en' } = options;
  const targetDir = process.cwd();
  const claudeDir = path.join(targetDir, '.claude');
  const nonInteractive = yes || dryRun;
  const zh = lang === 'zh';

  if (!dryRun && fs.existsSync(claudeDir)) {
    if (force) {
      backupFile(claudeDir);
    } else if (!nonInteractive) {
      const { proceed } = await inquirer.prompt([
        { type: 'confirm', name: 'proceed', message: zh ? '.claude/ 目录已存在，是否覆盖？' : '.claude/ already exists. Overwrite?', default: false },
      ]);
      if (!proceed) { console.log(zh ? '已取消。' : 'Aborted.'); process.exit(0); }
    }
  }

  let choices;
  if (nonInteractive) {
    const cfg = PRESET_CONFIGS[preset] || PRESET_CONFIGS.fullstack;
    choices = { includeClaudeMd: true, agents: cfg.agents, commands: cfg.commands };
  } else {
    const cfg = PRESET_CONFIGS[preset] || PRESET_CONFIGS.fullstack;
    choices = await inquirer.prompt([
      { type: 'confirm', name: 'includeClaudeMd', message: zh ? '创建包含 Agent Teams 使用指南的 CLAUDE.md？' : 'Create CLAUDE.md with Agent Teams usage guide?', default: true },
      { type: 'checkbox', name: 'agents', message: zh ? '选择子代理:' : 'Select sub-agents:', choices: [
        { name: zh ? '代码审查 (Code Reviewer)' : 'Code Reviewer', value: 'code-reviewer', checked: cfg.agents.includes('code-reviewer') },
        { name: zh ? '调试排错 (Debugger)' : 'Debugger', value: 'debugger', checked: cfg.agents.includes('debugger') },
        { name: zh ? '架构设计 (Architect)' : 'Architect', value: 'architect', checked: cfg.agents.includes('architect') },
        { name: zh ? '测试 (Tester)' : 'Tester', value: 'tester', checked: cfg.agents.includes('tester') },
        { name: zh ? '前端开发 (Frontend Dev)' : 'Frontend Developer', value: 'frontend-developer', checked: cfg.agents.includes('frontend-developer') },
        { name: zh ? '后端开发 (Backend Dev)' : 'Backend Developer', value: 'backend-developer', checked: cfg.agents.includes('backend-developer') },
        { name: zh ? 'UI/UX 设计 (UI/UX Designer)' : 'UI/UX Designer', value: 'ui-ux-designer', checked: cfg.agents.includes('ui-ux-designer') },
        { name: zh ? 'DevOps 工程师 (DevOps Engineer)' : 'DevOps Engineer', value: 'devops-engineer', checked: cfg.agents.includes('devops-engineer') },
        { name: zh ? '数据库设计 (Database Specialist)' : 'Database Specialist', value: 'database-specialist', checked: cfg.agents.includes('database-specialist') },
        { name: zh ? '项目协调 (Project Coordinator)' : 'Project Coordinator', value: 'project-coordinator', checked: cfg.agents.includes('project-coordinator') },
        { name: zh ? '文档编写 (Documentation Writer)' : 'Documentation Writer', value: 'documentation-writer', checked: false },
      ]},
      { type: 'checkbox', name: 'commands', message: zh ? '选择快捷命令:' : 'Select commands:', choices: [
        { name: zh ? '/review — 代码审查' : '/review', value: 'review', checked: cfg.commands.includes('review') },
        { name: zh ? '/test — 运行测试' : '/test', value: 'test', checked: cfg.commands.includes('test') },
        { name: zh ? '/deploy — 部署' : '/deploy', value: 'deploy', checked: cfg.commands.includes('deploy') },
      ]},
    ]);
    const { confirm } = await inquirer.prompt([
      { type: 'confirm', name: 'confirm', message: zh ? '确认生成配置？' : 'Generate configuration?', default: true },
    ]);
    if (!confirm) { console.log(zh ? '已取消。' : 'Aborted.'); process.exit(0); }
  }

  const files = generateConfig({
    claudeDir, preset,
    includeClaudeMd: choices.includeClaudeMd !== false,
    agents: choices.agents,
    commands: choices.commands,
    dryRun, force,
  });

  if (dryRun) {
    console.log(zh ? '\n[预览模式] 将创建以下文件:' : '\n[Dry Run] Would create:');
    for (const f of files) console.log('  - ' + f);
    return;
  }

  console.log(zh ? '\n配置已生成在 ' + claudeDir : '\nConfiguration generated in ' + claudeDir);
  console.log(zh ? '已创建文件:' : 'Files created:');
  for (const f of files) console.log('  - ' + f);
  console.log(zh ? '\n完成。Claude Code 项目已配置好。' : '\nDone. Claude Code is now configured for this project.');
}

// ── Welcome screen (double-click / no-args) ─────────────────────────────
async function showWelcome() {
  console.log('\n============================================');
  console.log('  Claude Config Generator  v' + pkg.version);
  console.log('============================================\n');

  // Language selection first
  const { lang } = await inquirer.prompt([
    {
      type: 'list',
      name: 'lang',
      message: 'Select language / 选择语言:',
      choices: [
        { name: '中文', value: 'zh' },
        { name: 'English', value: 'en' },
      ],
    },
  ]);

  if (lang === 'zh') {
    return showWelcomeZH();
  } else {
    return showWelcomeEN();
  }
}

async function showWelcomeZH() {
  console.log('为 Claude Code 项目自动生成 .claude/ 配置目录。\n');

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: '请选择操作:',
      choices: [
        { name: '生成配置（交互式）', value: 'init' },
        { name: '查看用法说明', value: 'help' },
        { name: '退出', value: 'exit' },
      ],
    },
  ]);

  if (action === 'exit') {
    console.log('再见！\n');
    process.exit(0);
  }

  if (action === 'help') {
    console.log('\n用法:');
    console.log('  claude-config-generator init');
    console.log('  claude-config-generator init --preset fullstack --yes');
    console.log('  claude-config-generator init --preset backend --dry-run');
    console.log('  claude-config-generator init --force\n');
    console.log('预设: fullstack | backend | cli');
    console.log('选项: --yes  --force  --dry-run\n');
    console.log('预设详情:');
    console.log('  fullstack  — 全栈 Web 应用    | 9 个代理 (含前后端/UI/DevOps/数据库)  | 命令: review, test, deploy');
    console.log('  backend    — 后端 API 服务    | 6 个代理 (含后端/数据库/DevOps)       | 命令: review, test, deploy');
    console.log('  cli        — CLI 命令行工具   | 3 个代理 (审查/调试/测试)             | 命令: review, test');
    console.log('============================================');
    return showWelcomeZH();
  }

  if (action === 'init') {
    const { preset } = await inquirer.prompt([
      {
        type: 'list',
        name: 'preset',
        message: '选择预设模板:',
        choices: [
          { name: 'Fullstack — 全栈 Web 应用（9 个代理，3 个命令）', value: 'fullstack' },
          { name: 'Backend — 后端 API 服务（6 个代理，3 个命令）', value: 'backend' },
          { name: 'CLI — 命令行工具（3 个代理，2 个命令）', value: 'cli' },
        ],
      },
    ]);

    await runInit({ preset: preset, yes: false, force: false, dryRun: false, lang: 'zh' });

    console.log('\n============================================');
    console.log('按 Enter 键退出...');

    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', function () {
      process.exit(0);
    });
  }
}

async function showWelcomeEN() {
  console.log('Generate .claude/ configuration for Claude Code projects.\n');

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to do?',
      choices: [
        { name: 'Generate configuration (interactive)', value: 'init' },
        { name: 'Show usage help', value: 'help' },
        { name: 'Exit', value: 'exit' },
      ],
    },
  ]);

  if (action === 'exit') {
    console.log('Goodbye!\n');
    process.exit(0);
  }

  if (action === 'help') {
    console.log('\nUsage:');
    console.log('  claude-config-generator init');
    console.log('  claude-config-generator init --preset fullstack --yes');
    console.log('  claude-config-generator init --preset backend --dry-run');
    console.log('  claude-config-generator init --force\n');
    console.log('Presets: fullstack | backend | cli');
    console.log('Options: --yes  --force  --dry-run\n');
    console.log('Preset details:');
    console.log('  fullstack  — web app          | 9 agents (frontend/backend/UI/DevOps/DB)  | commands: review, test, deploy');
    console.log('  backend    — API service      | 6 agents (backend/DB/DevOps)              | commands: review, test, deploy');
    console.log('  cli        — CLI tool         | 3 agents (review/debug/test)              | commands: review, test');
    console.log('============================================');
    return showWelcomeEN();
  }

  if (action === 'init') {
    const { preset } = await inquirer.prompt([
      {
        type: 'list',
        name: 'preset',
        message: 'Select a preset template:',
        choices: [
          { name: 'Fullstack (web app, 9 agents, 3 commands)', value: 'fullstack' },
          { name: 'Backend (API service, 6 agents, 3 commands)', value: 'backend' },
          { name: 'CLI (command-line tool, 3 agents, 2 commands)', value: 'cli' },
        ],
      },
    ]);

    await runInit({ preset: preset, yes: false, force: false, dryRun: false, lang: 'en' });

    console.log('\n============================================');
    console.log('Press Enter to exit...');

    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', function () {
      process.exit(0);
    });
  }
}

// ── CLI setup ──────────────────────────────────────────────────────────────
// Detect double-click: no meaningful CLI arguments provided
const args = process.argv.slice(1).filter(function (a) { return !a.includes('snapshot') && !a.includes('cli.cjs') && !a.includes('cli.mjs'); });

if (args.length === 0 && process.stdin.isTTY) {
  showWelcome().catch(function (err) {
    console.error('Error:', err.message);
    process.exit(1);
  });
} else {
  program
    .name('claude-config-generator')
    .description('Generate .claude/ configuration for Claude Code projects')
    .version(pkg.version);

  program
    .command('init')
    .description('Initialize .claude/ configuration directory')
    .option('--preset <name>', 'Use a preset configuration (fullstack, backend, cli)', 'fullstack')
    .option('-y, --yes', 'Non-interactive mode with defaults')
    .option('-f, --force', 'Overwrite existing files without prompting')
    .option('--dry-run', 'Show what would be created without writing files')
    .action(runInit);

  program.parse(process.argv);
}
