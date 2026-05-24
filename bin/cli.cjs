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

// ── Load shared tech stack data ───────────────────────────────────────────
const dataPath = path.join(__dirname, '..', 'data', 'tech-stacks.json');
const DATA = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

// ── Map JSON data to legacy-style accessors used by existing code ─────────
// Frontend: access via FRONTEND_STACKS[key].FRONTEND_FRAMEWORK etc.
// Backend:  access via BACKEND_STACKS[key].BACKEND_FRAMEWORK etc.
function mapFrontendStack(json) {
  return {
    label: json.label,
    zhLabel: json.zhLabel,
    FRONTEND_FRAMEWORK: json.framework,
    FRONTEND_BUILD: json.build,
    FRONTEND_DEV: json.dev,
    FRONTEND_LINT: json.lint,
    FRONTEND_PORT: json.port,
    FRONTEND_STRUCTURE: json.structure,
  };
}
function mapBackendStack(json) {
  return {
    label: json.label,
    zhLabel: json.zhLabel,
    BACKEND_FRAMEWORK: json.framework,
    PACKAGE_MANAGER: json.packageManager,
    BUILD_COMMAND: json.build,
    TEST_COMMAND: json.test,
    LINT_COMMAND: json.lint,
    RUN_COMMAND: json.run,
    API_PORT: json.apiPort,
    NODE_VERSION: json.nodeVersion,
    DATABASE_URL: json.databaseUrl,
    REDIS_URL: json.redisUrl,
    API_BASE_URL: json.apiBaseUrl,
    BACKEND_STRUCTURE: json.structure,
  };
}

const FRONTEND_STACKS = {};
for (const [k, v] of Object.entries(DATA.frontendStacks)) {
  FRONTEND_STACKS[k] = mapFrontendStack(v);
}
const BACKEND_STACKS = {};
for (const [k, v] of Object.entries(DATA.backendStacks)) {
  BACKEND_STACKS[k] = mapBackendStack(v);
}

const ROLE_STACKS = {};
for (const [k, v] of Object.entries(DATA.roleStacks)) {
  ROLE_STACKS[k] = { category: v.category, label: v.category + ' Framework', zhLabel: v.category + ' 框架' };
}

const CATEGORY_STACKS = DATA.categoryStacks;
const PRESET_TECH_COMBOS = DATA.presetTechCombos;
const PRESET_CONFIGS = {};
for (const [k, v] of Object.entries(DATA.presets)) {
  PRESET_CONFIGS[k] = { agents: v.agents, commands: v.commands };
}

// ── Helper: get stack label by key ────────────────────────────────────────
function getStackLabel(stackKey, zh) {
  if (!stackKey) return '';
  var fe = FRONTEND_STACKS[stackKey];
  if (fe) return zh ? (fe.zhLabel || fe.label) : fe.label;
  var be = BACKEND_STACKS[stackKey];
  if (be) return zh ? (be.zhLabel || be.label) : be.label;
  return stackKey;
}

// ── Agent labels (from shared data) ───────────────────────────────────────
function getAgentLabel(key, zh) {
  var info = DATA.agentLabels[key];
  if (!info) return key;
  return zh ? (info.zh || info.en) : (info.en || info.zh);
}

// ── Template engine ────────────────────────────────────────────────────────
function renderTemplate(content, vars) {
  if (!content) return '';
  let result = content;
  // {{#IF var}}...{{/IF}}
  result = result.replace(/\{\{#IF\s+(\w+)\}\}([\s\S]*?)\{\{\/IF\}\}/g, (_, v, c) => {
    const val = vars[v];
    return (val !== undefined && val !== null && val !== false && val !== '') ? c : '';
  });
  // {{#EACH var}}...{{.}}...{{/EACH}}
  result = result.replace(/\{\{#EACH\s+(\w+)\}\}([\s\S]*?)\{\{\/EACH\}\}/g, (_, v, c) => {
    const arr = vars[v];
    if (!Array.isArray(arr) || arr.length === 0) return '';
    return arr.map(item => c.replace(/\{\{\.\}\}/g, String(item))).join('');
  });
  // {{var}}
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
// These provide default agent/command content when no template file exists.
function agentContent(type, lang, techStack) {
  const zh = lang === 'zh';
  var techLine = '';
  if (techStack) {
    var label = getStackLabel(techStack, zh);
    techLine = zh ? '\n**负责技术栈**: ' + label + '\n' : '\n**Responsible tech stack**: ' + label + '\n';
  }
  const map = {
    'code-reviewer': zh
      ? '# 代码审查代理\n\n你是一位全面的代码审查专家。\n\n## 关注领域\n- 逻辑错误和边界情况\n- 性能瓶颈\n- 安全漏洞（OWASP Top 10）\n- 代码风格一致性\n- 测试覆盖率\n'
      : '# Code Reviewer Agent\n\nYou are a thorough code reviewer.\n\n## Focus Areas\n- Logic errors and edge cases\n- Performance bottlenecks\n- Security vulnerabilities (OWASP Top 10)\n- Code style consistency\n- Test coverage\n',
    'debugger': zh
      ? '# 调试代理\n\n你是一位调试专家。\n\n## 排查流程\n1. 复现问题\n2. 缩小根因范围\n3. 提出并实施修复\n4. 验证修复有效\n'
      : '# Debugger Agent\n\nYou are a debugging specialist.\n\n## Approach\n1. Reproduce the issue\n2. Narrow down root cause\n3. Propose and implement a fix\n4. Verify the fix works\n',
    'architect': zh
      ? '# 架构师代理\n\n你负责设计系统架构和组件结构。\n\n## 设计原则\n- 模块化\n- 可扩展性\n- 可维护性\n'
      : '# Architect Agent\n\nYou design system architecture and component structure.\n\n## Principles\n- Modularity\n- Scalability\n- Maintainability\n',
    'tester': zh
      ? '# 测试代理\n\n你采用 TDD 方式编写和运行测试。\n\n## 关注领域\n- 边界情况覆盖\n- 集成测试\n- 回归测试\n'
      : '# Tester Agent\n\nYou write and run tests with a TDD approach.\n\n## Focus Areas\n- Edge case coverage\n- Integration testing\n- Regression testing\n',
    'frontend-developer': zh
      ? '# 前端开发代理\n\n你专注于前端开发。\n\n## 关注领域\n- UI 组件实现\n- 状态管理\n- 响应式设计\n- 性能优化\n- 无障碍访问 (a11y)\n'
      : '# Frontend Developer Agent\n\nYou specialize in frontend development.\n\n## Focus Areas\n- UI component implementation\n- State management\n- Responsive design\n- Performance optimization\n- Accessibility (a11y)\n',
    'backend-developer': zh
      ? '# 后端开发代理\n\n你专注于后端开发。\n\n## 关注领域\n- API 设计与实现\n- 业务逻辑\n- 认证与授权\n- 数据处理\n- 服务集成\n'
      : '# Backend Developer Agent\n\nYou specialize in backend development.\n\n## Focus Areas\n- API design and implementation\n- Business logic\n- Authentication and authorization\n- Data processing\n- Service integration\n',
    'ui-ux-designer': zh
      ? '# UI/UX 设计代理\n\n你设计直观美观的用户界面。\n\n## 关注领域\n- 用户体验流程\n- 视觉设计一致性\n- 无障碍标准\n- 设计系统维护\n- 原型设计\n'
      : '# UI/UX Designer Agent\n\nYou design intuitive and beautiful user interfaces.\n\n## Focus Areas\n- User experience flows\n- Visual design consistency\n- Accessibility standards\n- Design system maintenance\n- Prototyping\n',
    'devops-engineer': zh
      ? '# DevOps 工程师代理\n\n你负责 CI/CD、基础设施和部署。\n\n## 关注领域\n- 构建和部署流水线\n- 环境配置\n- 容器化 (Docker)\n- 监控和日志\n- 基础设施即代码\n'
      : '# DevOps Engineer Agent\n\nYou manage CI/CD, infrastructure, and deployment.\n\n## Focus Areas\n- Build and deployment pipelines\n- Environment configuration\n- Containerization (Docker)\n- Monitoring and logging\n- Infrastructure as Code\n',
    'database-specialist': zh
      ? '# 数据库专家代理\n\n你设计和优化数据库系统。\n\n## 关注领域\n- 模式设计与规范化\n- 查询优化\n- 索引策略\n- 迁移规划\n- 数据建模\n'
      : '# Database Specialist Agent\n\nYou design and optimize database systems.\n\n## Focus Areas\n- Schema design and normalization\n- Query optimization\n- Index strategy\n- Migration planning\n- Data modeling\n',
    'project-coordinator': zh
      ? '# 项目协调代理\n\n你协调项目执行和团队协作。\n\n## 关注领域\n- 任务拆分与估算\n- 进度跟踪\n- 需求澄清\n- 风险识别\n- 干系人沟通\n'
      : '# Project Coordinator Agent\n\nYou coordinate project execution and team alignment.\n\n## Focus Areas\n- Task breakdown and estimation\n- Progress tracking\n- Requirements clarification\n- Risk identification\n- Stakeholder communication\n',
    'documentation-writer': zh
      ? '# 文档编写代理\n\n你编写清晰简洁的文档。\n'
      : '# Documentation Writer Agent\n\nYou write clear, concise documentation.\n',
    'cli-tester': zh
      ? '# CLI 测试代理\n\n你专注于测试命令行接口。\n'
      : '# CLI Tester Agent\n\nYou specialize in testing command-line interfaces.\n',
    'embedded-developer': zh
      ? '# 嵌入式开发代理\n\n你专注于嵌入式系统和固件开发。\n\n## 关注领域\n- 裸机编程与 RTOS 使用\n- 外设驱动开发 (I2C, SPI, UART, GPIO)\n- 内存受限环境优化\n- 硬件抽象层 (HAL) 设计\n- 中断处理与实时约束\n- 交叉编译与工具链配置\n- 上板调试 (JTAG/SWD)\n'
      : '# Embedded Developer Agent\n\nYou specialize in embedded systems and firmware development.\n\n## Focus Areas\n- Bare-metal programming and RTOS usage\n- Peripheral driver development (I2C, SPI, UART, GPIO)\n- Memory-constrained optimization\n- Hardware abstraction layer (HAL) design\n- Interrupt handling and real-time constraints\n- Cross-compilation and toolchain setup\n- Board bring-up and debugging (JTAG/SWD)\n',
    'mobile-developer': zh
      ? '# 移动端开发代理\n\n你专注于跨平台和原生移动应用开发。\n\n## 关注领域\n- 移动端 UI/UX 模式与平台规范\n- 导航架构与状态管理\n- 离线优先数据与缓存策略\n- 推送通知与后台处理\n- 应用商店提交与签名\n- 平台特定 API（相机、GPS、生物识别）\n- 性能分析与电池优化\n'
      : '# Mobile Developer Agent\n\nYou specialize in cross-platform and native mobile app development.\n\n## Focus Areas\n- Mobile UI/UX patterns and platform guidelines\n- Navigation architecture and state management\n- Offline-first data and caching strategies\n- Push notifications and background processing\n- App store submission and code signing\n- Platform-specific APIs (Camera, GPS, Biometrics)\n- Performance profiling and battery optimization\n',
  };
  var content = map[type] || '# ' + type + ' Agent\n\nSpecialized agent for ' + type + ' tasks.\n';
  if (techLine) content += techLine;
  return content;
}

function commandContent(type, lang) {
  const zh = lang === 'zh';
  const map = {
    review: zh
      ? '# /review — 代码审查\n\n审查暂存的更改。检查错误、安全问题、代码风格和测试覆盖率。提供带严重程度的结构化报告。'
      : '# /review — Code Review\n\nReview staged changes. Check for bugs, security issues, style, and test coverage. Provide a structured report with severity ratings.',
    test: zh
      ? '# /test — 运行测试\n\n执行测试套件。输出摘要：总计、通过、失败、跳过。对于每个失败，显示测试名称和错误信息。'
      : '# /test — Run Tests\n\nExecute the test suite. Report summary: total, passed, failed, skipped. For each failure, show the test name and error.',
    deploy: zh
      ? '# /deploy — 部署\n\n执行部署流程：验证测试、构建、部署、冒烟测试。报告部署状态。'
      : '# /deploy — Deploy\n\nRun deployment workflow: verify tests, build, deploy, smoke test. Report status.',
    lint: zh
      ? '# /lint — 代码检查\n\n运行检查工具，自动修复可自动修复的问题，报告剩余问题。'
      : '# /lint — Lint\n\nRun linter, fix auto-fixable issues, report remaining problems.',
    migrate: zh
      ? '# /migrate — 数据库迁移\n\n运行迁移，验证模式，报告结果。'
      : '# /migrate — Database Migration\n\nRun migrations, verify schema, report results.',
  };
  return map[type] || '# /' + type + '\n\nCustom command for ' + type + ' workflow.\n';
}

// ── Generation ─────────────────────────────────────────────────────────────
function buildVariables(options) {
  const preset = options.preset || 'fullstack';
  const feKey = options.frontendStack || 'none';
  const beKey = options.backendStack || (preset === 'custom' ? 'none' : 'node-express');
  const fe = FRONTEND_STACKS[feKey] || FRONTEND_STACKS['none'];
  const be = BACKEND_STACKS[beKey] || BACKEND_STACKS['none'];
  const zh = options.lang === 'zh';
  const agentTechSelections = options.agentTechSelections || {};

  const hasFrontend = feKey !== 'none';
  const hasBackend = beKey !== 'none';
  const noTechStack = !hasFrontend && !hasBackend;

  const defaults = zh ? {
    PROJECT_NAME: preset, PROJECT_DESCRIPTION: preset === 'refactor' ? '代码重构项目 — 对现有代码进行内容和结构重构，重构后需输出重构文档' : preset + ' 项目',
    CONVENTION_1: '使用 ES 模块', CONVENTION_2: '遵循现有代码风格',
    CONVENTION_3: '编写测试', CONVENTION_4: '保持函数短小',
    CONVENTION_5: preset === 'refactor' ? '重构完成后编写详细的重构文档' : '记录非显而易见的决策',
    DEPLOY_COMMAND: 'npm run deploy', ROLLBACK_COMMAND: 'git revert HEAD',
    DEFAULT_MODEL: 'claude-sonnet-4-6', PRE_COMMIT_HOOK: 'npm run lint && npm test',
    POST_DEPLOY_HOOK: 'npm run smoke-test', NODE_ENV: 'development',
    LOG_LEVEL: 'info', JWT_SECRET: 'change-me-in-production',
    DEPLOY_ENVIRONMENT: 'staging', DEPLOY_VERSION: 'latest',
  } : {
    PROJECT_NAME: preset, PROJECT_DESCRIPTION: preset === 'refactor' ? 'Code refactoring project — Refactor existing code content & structure, produce documentation after completion' : preset + ' project',
    CONVENTION_1: 'Use ES modules', CONVENTION_2: 'Follow existing code style',
    CONVENTION_3: 'Write tests', CONVENTION_4: 'Keep functions small',
    CONVENTION_5: preset === 'refactor' ? 'Write detailed refactoring documentation after completion' : 'Document non-obvious decisions',
    DEPLOY_COMMAND: 'npm run deploy', ROLLBACK_COMMAND: 'git revert HEAD',
    DEFAULT_MODEL: 'claude-sonnet-4-6', PRE_COMMIT_HOOK: 'npm run lint && npm test',
    POST_DEPLOY_HOOK: 'npm run smoke-test', NODE_ENV: 'development',
    LOG_LEVEL: 'info', JWT_SECRET: 'change-me-in-production',
    DEPLOY_ENVIRONMENT: 'staging', DEPLOY_VERSION: 'latest',
  };

  const techStackParts = [];
  if (hasFrontend) techStackParts.push(fe.FRONTEND_FRAMEWORK);
  if (hasBackend) techStackParts.push(be.BACKEND_FRAMEWORK);

  const projectStructureParts = [];
  if (hasFrontend) projectStructureParts.push(fe.FRONTEND_STRUCTURE);
  if (hasBackend) projectStructureParts.push(be.BACKEND_STRUCTURE);

  const buildParts = [];
  if (hasFrontend && fe.FRONTEND_BUILD) buildParts.push(fe.FRONTEND_BUILD);
  if (hasBackend && be.BUILD_COMMAND) buildParts.push(be.BUILD_COMMAND);

  const lintParts = [];
  if (hasFrontend && fe.FRONTEND_LINT) lintParts.push(fe.FRONTEND_LINT);
  if (hasBackend && be.LINT_COMMAND) lintParts.push(be.LINT_COMMAND);

  const runParts = [];
  if (hasFrontend && fe.FRONTEND_DEV) runParts.push(fe.FRONTEND_DEV);
  if (hasBackend && be.RUN_COMMAND) runParts.push(be.RUN_COMMAND);

  var noTechRef = zh ? '参考项目现有配置' : 'Refer to existing project configuration';
  var noTechDesc = zh ? '使用项目现有技术栈' : 'Use existing project tech stack';
  var noTechStruct = zh ? '保持原有项目结构' : 'Keep existing project structure';

  var customTechDesc = '';
  var agentTechKeys = Object.keys(agentTechSelections);
  if (agentTechKeys.length > 0) {
    var seen = {};
    var parts = [];
    for (var i = 0; i < agentTechKeys.length; i++) {
      var sk = agentTechSelections[agentTechKeys[i]];
      if (!sk || sk === 'general' || seen[sk]) continue;
      seen[sk] = true;
      var label = getStackLabel(sk, zh);
      if (label) parts.push(label);
    }
    if (parts.length > 0) customTechDesc = parts.join(' + ');
  }

  var isCustomWithTech = preset === 'custom' && customTechDesc;

  return Object.assign({}, defaults, {
    TECH_STACK: isCustomWithTech ? customTechDesc : (noTechStack ? noTechDesc : techStackParts.join(' + ')),
    PROJECT_STRUCTURE: isCustomWithTech ? (zh ? '按角色分类的模块结构' : 'Role-based module structure') : (noTechStack ? noTechStruct : projectStructureParts.join('\n')),
    BUILD_COMMAND: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : buildParts.join(' && ')),
    TEST_COMMAND: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : (be.TEST_COMMAND || 'npm test')),
    LINT_COMMAND: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : lintParts.join(' && ')),
    RUN_COMMAND: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : runParts.join(' & ')),
    PACKAGE_MANAGER: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : (hasBackend ? be.PACKAGE_MANAGER : (hasFrontend ? 'npm' : ''))),
    DEV_PORT: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : (fe.FRONTEND_PORT || be.API_PORT)),
    APP_PORT: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : be.API_PORT),
    NODE_VERSION: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : (be.NODE_VERSION || (hasFrontend ? '>=18' : ''))),
    API_BASE_URL: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : be.API_BASE_URL),
    DATABASE_URL: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : be.DATABASE_URL),
    REDIS_URL: isCustomWithTech ? noTechRef : (noTechStack ? noTechRef : be.REDIS_URL),
    IS_REFACTOR: preset === 'refactor' ? '1' : '',
    NO_TECH_STACK: (noTechStack && !isCustomWithTech) ? '1' : '',
  });
}

function generateConfig(options) {
  const { claudeDir, includeClaudeMd, agents, commands, dryRun } = options;
  const zh = options.lang === 'zh';
  const agentTechSelections = options.agentTechSelections || {};
  const vars = buildVariables(options);
  // Add arrays for template {{#EACH}} blocks
  vars.commands = commands || [];
  vars.agents = agents || [];
  const files = [];

  function loadTemplateLang(name) {
    if (zh) {
      const ext = name.lastIndexOf('.');
      const zhName = name.slice(0, ext) + '.zh' + name.slice(ext);
      const tpl = loadTemplate(zhName);
      if (tpl) return tpl;
    }
    return loadTemplate(name);
  }

  if (dryRun) {
    if (includeClaudeMd) files.push('.claude/CLAUDE.md');
    files.push('.claude/settings.local.json');
    for (const a of agents || []) files.push('.claude/agents/' + a + '.md');
    for (const c of commands || []) files.push('.claude/commands/' + c + '.md');
    return files;
  }

  fs.ensureDirSync(claudeDir);

  if (includeClaudeMd) {
    const tpl = loadTemplateLang('CLAUDE.md.template');
    let content;
    if (tpl) {
      content = renderTemplate(tpl, vars);
    } else {
      const agentSection = (agents || []).length
        ? (zh ? '\n## Agent Teams 使用指南\n\n可用代理:\n' : '\n## Agent Teams Usage Guide\n\nAvailable agents:\n')
          + agents.map(a => '- **@' + a + '**').join('\n') + '\n'
        : '';
      content = (zh
        ? '# ' + (vars.PROJECT_NAME || 'my-project') + '\n\n## 概览\n- **语言**: JavaScript\n- **类型**: ' + (options.preset || 'library') + '\n'
        : '# ' + (vars.PROJECT_NAME || 'my-project') + '\n\n## Overview\n- **Language**: JavaScript\n- **Type**: ' + (options.preset || 'library') + '\n'
      ) + agentSection + '\n*Generated by claude-config-generator*\n';
    }
    fs.writeFileSync(path.join(claudeDir, 'CLAUDE.md'), content, 'utf-8');
    files.push('.claude/CLAUDE.md');
  }

  const settingsTpl = loadTemplateLang('settings.json.template');
  let settings;
  if (settingsTpl) {
    settings = JSON.parse(renderTemplate(settingsTpl, vars));
  } else {
    settings = {
      model: 'claude-sonnet-4-6',
      permissions: {
        allow: ['read', 'edit', 'glob', 'grep', 'bash', 'write', 'notebook_edit'],
        deny: [],
        custom: { bash: { allow_patterns: ['npm', 'node', 'git', 'curl', 'docker'], deny_patterns: ['rm -rf /', 'rm -rf ~', '> /dev/sda', 'mkfs.*', 'dd.*'] } }
      },
      hooks: {
        PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'npm run lint && npm test', timeout: 60000 }] }],
        PostToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'npm run smoke-test', timeout: 120000 }] }],
        Stop: [{ matcher: '', hooks: [{ type: 'command', command: 'echo "Error at $(date)" >> .claude/error.log', timeout: 5000 }] }]
      }
    };
  }
  fs.writeFileSync(path.join(claudeDir, 'settings.local.json'), JSON.stringify(settings, null, 2) + '\n', 'utf-8');
  files.push('.claude/settings.local.json');

  if ((agents || []).length > 0) {
    const d = path.join(claudeDir, 'agents');
    fs.ensureDirSync(d);
    for (const a of agents) {
      const tpl = loadTemplateLang('agents/' + a + '.md');
      fs.writeFileSync(path.join(d, a + '.md'), tpl ? renderTemplate(tpl, vars) : agentContent(a, options.lang, agentTechSelections[a]), 'utf-8');
      files.push('.claude/agents/' + a + '.md');
    }
  }

  if ((commands || []).length > 0) {
    const d = path.join(claudeDir, 'commands');
    fs.ensureDirSync(d);
    for (const c of commands) {
      const tpl = loadTemplateLang('commands/' + c + '.md');
      fs.writeFileSync(path.join(d, c + '.md'), tpl ? renderTemplate(tpl, vars) : commandContent(c, options.lang), 'utf-8');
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
    const combos = PRESET_TECH_COMBOS[preset] || PRESET_TECH_COMBOS.fullstack;
    const def = combos[0] || {};
    choices = { includeClaudeMd: true, frontendStack: def.frontend || 'none', backendStack: def.backend || 'none', agents: cfg.agents, commands: cfg.commands, agentTechSelections: {} };
  } else {
    const cfg = PRESET_CONFIGS[preset] || PRESET_CONFIGS.fullstack;
    const combos = PRESET_TECH_COMBOS[preset] || PRESET_TECH_COMBOS.fullstack;

    // Step 1: CLAUDE.md
    const { includeClaudeMd } = await inquirer.prompt([
      { type: 'confirm', name: 'includeClaudeMd', message: zh ? '创建包含 Agent Teams 使用指南的 CLAUDE.md？' : 'Create CLAUDE.md with Agent Teams usage guide?', default: true },
    ]);

    var selectedAgents, techComboId, agentTechSelections = {};

    if (preset === 'custom') {
      // ── Custom flow: select all agents, then select all tech stacks
      var agentResult = await inquirer.prompt([
        { type: 'checkbox', name: 'agents', message: zh ? '选择子代理:' : 'Select sub-agents:', pageSize: 13, choices:
          Object.keys(DATA.agentLabels).map(k => {
            var lb = getAgentLabel(k, zh);
            return { name: lb, value: k, checked: false };
          })
        },
      ]);
      selectedAgents = agentResult.agents;

      if (selectedAgents.length > 0) {
        var echoLabels = [];
        for (var a = 0; a < selectedAgents.length; a++) {
          echoLabels.push(getAgentLabel(selectedAgents[a], zh));
        }
        console.log((zh ? '已选代理: ' : 'Selected agents: ') + echoLabels.join(', '));
      }

      if (selectedAgents.length > 0) {
        var stackAgentMap = {};
        for (var i = 0; i < selectedAgents.length; i++) {
          var ag = selectedAgents[i];
          var roleInfo = ROLE_STACKS[ag];
          if (roleInfo && roleInfo.category !== 'general') {
            var catStacks = CATEGORY_STACKS[roleInfo.category] || [];
            for (var j = 0; j < catStacks.length; j++) {
              var sk = catStacks[j];
              if (!stackAgentMap[sk]) stackAgentMap[sk] = [];
              if (stackAgentMap[sk].indexOf(getAgentLabel(ag, zh)) === -1) {
                stackAgentMap[sk].push(getAgentLabel(ag, zh));
              }
            }
          }
        }
        var stackKeys = Object.keys(stackAgentMap);
        if (stackKeys.length > 0) {
          var stackChoices = stackKeys.map(function (sk) {
            var label = getStackLabel(sk, zh);
            var hint = stackAgentMap[sk].join('、');
            return { name: label + (zh ? ' (建议: ' : ' (suggested: ') + hint + ')', value: sk };
          });
          var { techStacks } = await inquirer.prompt([
            { type: 'checkbox', name: 'techStacks',
              message: zh ? '选择技术栈（括号内为建议使用的子代理）:' : 'Select tech stacks (suggested agents in parentheses):',
              pageSize: stackChoices.length, choices: stackChoices },
          ]);
          if (techStacks && techStacks.length > 0) {
            var cleanNames = techStacks.map(function (k) { return getStackLabel(k, zh); });
            console.log((zh ? '已选技术栈: ' : 'Selected tech stacks: ') + cleanNames.join(', '));
          }
          if (techStacks && techStacks.length > 0) {
            for (var m = 0; m < selectedAgents.length; m++) {
              var sag = selectedAgents[m];
              var sri = ROLE_STACKS[sag];
              if (sri) {
                var scatStacks = CATEGORY_STACKS[sri.category] || [];
                for (var n = 0; n < techStacks.length; n++) {
                  if (scatStacks.indexOf(techStacks[n]) !== -1) {
                    agentTechSelections[sag] = techStacks[n];
                    break;
                  }
                }
              }
            }
          }
        }
      }
    } else {
      // ── Standard flow (all presets except custom)
      if (preset === 'all') {
        selectedAgents = cfg.agents;
      } else {
        var agentChoices = Object.keys(DATA.agentLabels).map(k => {
          var lb = getAgentLabel(k, zh);
          return { name: lb, value: k, checked: cfg.agents.indexOf(k) !== -1 };
        });
        var agentResult = await inquirer.prompt([
          { type: 'checkbox', name: 'agents', message: zh ? '选择子代理:' : 'Select sub-agents:', pageSize: 13, choices: agentChoices },
        ]);
        selectedAgents = agentResult.agents;
      }

      if (combos.length > 0) {
        var comboResult = await inquirer.prompt([
          { type: 'list', name: 'techCombo', message: zh ? '选择技术栈组合:' : 'Select tech stack combo:', pageSize: combos.length, choices: combos.map(function (c) {
            return { name: zh ? c.zhDesc : c.desc, value: c.id };
          }) },
        ]);
        techComboId = comboResult.techCombo;
      }
    }

    // Step 4: Commands
    var cmdResult = await inquirer.prompt([
      { type: 'checkbox', name: 'commands', message: zh ? '选择快捷命令:' : 'Select commands:', choices: [
        { name: zh ? '/review — 代码审查' : '/review', value: 'review', checked: cfg.commands.indexOf('review') !== -1 },
        { name: zh ? '/test — 运行测试' : '/test', value: 'test', checked: cfg.commands.indexOf('test') !== -1 },
        { name: zh ? '/deploy — 部署' : '/deploy', value: 'deploy', checked: cfg.commands.indexOf('deploy') !== -1 },
      ]},
    ]);

    // Step 5: Summary
    console.log(zh ? '\n── 配置摘要 ──' : '\n── Summary ──');
    var summaryAgentNames = [];
    for (var s = 0; s < selectedAgents.length; s++) {
      var name_zh = getAgentLabel(selectedAgents[s], zh);
      if (preset === 'custom' && agentTechSelections[selectedAgents[s]]) {
        name_zh += ' (' + getStackLabel(agentTechSelections[selectedAgents[s]], zh) + ')';
      }
      summaryAgentNames.push(name_zh);
    }
    console.log((zh ? '  代理' : '  Agents') + ' (' + selectedAgents.length + '): ' + (summaryAgentNames.length > 0 ? summaryAgentNames.join(', ') : (zh ? '无' : 'none')));
    if (preset === 'custom') {
      var customTechKeys = Object.keys(agentTechSelections);
      var uniqueTechs = [];
      for (var t = 0; t < customTechKeys.length; t++) {
        var tv = agentTechSelections[customTechKeys[t]];
        if (uniqueTechs.indexOf(tv) === -1) uniqueTechs.push(tv);
      }
      var techDisplay = uniqueTechs.length > 0 ? uniqueTechs.map(function (k) { return getStackLabel(k, zh); }).join(' + ') : (zh ? '未指定' : 'not specified');
      console.log((zh ? '  技术栈: ' : '  Tech stack: ') + techDisplay);
    } else if (techComboId) {
      var refCombos = PRESET_TECH_COMBOS[preset] || [];
      var foundCombo = refCombos.find(function (c) { return c.id === techComboId; }) || {};
      var comboDisplay = foundCombo ? (zh ? (foundCombo.zhDesc || foundCombo.desc) : foundCombo.desc) : techComboId;
      console.log((zh ? '  技术栈组合: ' : '  Tech combo: ') + comboDisplay);
    }
    var cmdDisplay = cmdResult.commands.length > 0 ? cmdResult.commands.join(', ') : (zh ? '无' : 'none');
    console.log((zh ? '  命令' : '  Commands') + ' (' + cmdResult.commands.length + '): ' + cmdDisplay);

    // Step 6: Confirm
    const { confirm } = await inquirer.prompt([
      { type: 'confirm', name: 'confirm', message: zh ? '确认生成配置？' : 'Generate configuration?', default: true },
    ]);
    if (!confirm) { console.log(zh ? '已取消。' : 'Aborted.'); process.exit(0); }

    choices = { includeClaudeMd: includeClaudeMd, agents: selectedAgents, commands: cmdResult.commands, agentTechSelections: agentTechSelections };
    if (techComboId !== undefined) choices.techCombo = techComboId;
  }

  // Resolve frontend/backend stacks
  var fsStack, bsStack;
  if (preset === 'custom') {
    fsStack = 'none';
    bsStack = 'none';
    var agentTechKeys = Object.keys(choices.agentTechSelections || {});
    for (var i = 0; i < agentTechKeys.length; i++) {
      var sk = choices.agentTechSelections[agentTechKeys[i]];
      if (fsStack === 'none' && FRONTEND_STACKS[sk]) fsStack = sk;
      if (bsStack === 'none' && BACKEND_STACKS[sk]) bsStack = sk;
      if (fsStack !== 'none' && bsStack !== 'none') break;
    }
  } else {
    const combos = PRESET_TECH_COMBOS[preset] || PRESET_TECH_COMBOS.fullstack;
    const combo = combos.find(function (c) { return c.id === choices.techCombo; }) || combos[0] || {};
    fsStack = choices.frontendStack || combo.frontend || 'none';
    bsStack = choices.backendStack || combo.backend || 'none';
  }

  const files = generateConfig({
    claudeDir, preset,
    includeClaudeMd: choices.includeClaudeMd !== false,
    frontendStack: fsStack,
    backendStack: bsStack,
    agents: choices.agents,
    commands: choices.commands,
    agentTechSelections: choices.agentTechSelections || {},
    dryRun, force,
    lang: options.lang,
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

  return lang === 'zh' ? showWelcomeZH() : showWelcomeEN();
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

  if (action === 'exit') { console.log('再见！\n'); process.exit(0); }

  if (action === 'help') {
    console.log('\n用法:');
    console.log('  claude-config-generator init');
    console.log('  claude-config-generator init --preset fullstack --yes');
    console.log('  claude-config-generator init --preset backend --dry-run');
    console.log('  claude-config-generator init --force\n');
    console.log('预设: fullstack | backend | cli | frontend | embedded | mobile | refactor | all | custom');
    console.log('选项: --yes  --force  --dry-run --lang zh|en\n');
    console.log('预设详情:');
    var presetKeys = Object.keys(DATA.presets);
    for (var i = 0; i < presetKeys.length; i++) {
      var pk = presetKeys[i];
      var pInfo = DATA.presets[pk];
      var agentCount = pInfo.agents.length;
      var cmdCount = pInfo.commands.length;
      console.log('  ' + pk + '  — ' + (DATA.presets[pk].agents.length + ' agents, ' + DATA.presets[pk].commands.length + ' commands'));
    }
    console.log('============================================');
    return showWelcomeZH();
  }

  if (action === 'init') {
    var presetChoices = Object.keys(DATA.presets).map(k => {
      var p = DATA.presets[k];
      return { name: p.name + ' — ' + p.agents.length + ' 个代理，' + p.commands.length + ' 个命令', value: k };
    });
    const { preset } = await inquirer.prompt([
      { type: 'list', name: 'preset', message: '选择预设模板:', pageSize: 9, choices: presetChoices },
    ]);

    await runInit({ preset: preset, yes: false, force: false, dryRun: false, lang: 'zh' });

    console.log('\n============================================');
    console.log('按 Enter 键退出...');
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', function () { process.exit(0); });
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

  if (action === 'exit') { console.log('Goodbye!\n'); process.exit(0); }

  if (action === 'help') {
    console.log('\nUsage:');
    console.log('  claude-config-generator init');
    console.log('  claude-config-generator init --preset fullstack --yes');
    console.log('  claude-config-generator init --preset backend --dry-run');
    console.log('  claude-config-generator init --force\n');
    console.log('Presets: fullstack | backend | cli | frontend | embedded | mobile | refactor | all | custom');
    console.log('Options: --yes  --force  --dry-run --lang zh|en\n');
    console.log('Preset details:');
    var presetKeys = Object.keys(DATA.presets);
    for (var i = 0; i < presetKeys.length; i++) {
      var pk = presetKeys[i];
      var p = DATA.presets[pk];
      console.log('  ' + pk + ' — ' + p.agents.length + ' agents, ' + p.commands.length + ' commands');
    }
    console.log('============================================');
    return showWelcomeEN();
  }

  if (action === 'init') {
    var presetChoices = Object.keys(DATA.presets).map(k => {
      var p = DATA.presets[k];
      return { name: p.name + ' (' + p.agents.length + ' agents, ' + p.commands.length + ' commands)', value: k };
    });
    const { preset } = await inquirer.prompt([
      { type: 'list', name: 'preset', message: 'Select a preset template:', pageSize: 9, choices: presetChoices },
    ]);

    await runInit({ preset: preset, yes: false, force: false, dryRun: false, lang: 'en' });

    console.log('\n============================================');
    console.log('Press Enter to exit...');
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', function () { process.exit(0); });
  }
}

// ── CLI setup ──────────────────────────────────────────────────────────────
function maximizeWindow() {
  if (process.platform !== 'win32') return;
  if (!process.stdin.isTTY) return;
  try {
    require('child_process').execSync(
      'powershell -NoProfile -Command "Add-Type -Name W -Namespace C -MemberDefinition \'[DllImport(\\"Kernel32.dll\\")]public static extern IntPtr GetConsoleWindow();[DllImport(\\"User32.dll\\")]public static extern bool ShowWindow(IntPtr hWnd,Int32 nCmdShow);\'; [C.W]::ShowWindow([C.W]::GetConsoleWindow(), 3)"',
      { stdio: 'ignore', timeout: 3000 }
    );
  } catch (_) {}
}
maximizeWindow();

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
    .option('--preset <name>', 'Preset: fullstack, backend, cli, frontend, embedded, mobile, refactor, all, custom', 'fullstack')
    .option('--lang <lang>', 'Language: zh or en', 'en')
    .option('-y, --yes', 'Non-interactive mode with defaults')
    .option('-f, --force', 'Overwrite existing files without prompting')
    .option('--dry-run', 'Show what would be created without writing files')
    .action(runInit);

  program.parse(process.argv);
}
