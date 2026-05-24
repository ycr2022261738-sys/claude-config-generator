import inquirer from 'inquirer';
import { existsSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { generateConfig } from '../generators/config-generator.js';
import { backupFile } from '../utils/backup.js';
import { getQuestions, getPresetQuestions } from '../prompts/questions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ── Load shared tech stack data ──────────────────────────────────────────
const dataPath = join(__dirname, '..', '..', 'data', 'tech-stacks.json');
const DATA = JSON.parse(readFileSync(dataPath, 'utf-8'));

const PRESET_CONFIGS = {};
for (const [k, v] of Object.entries(DATA.presets)) {
  PRESET_CONFIGS[k] = { name: v.name, agents: v.agents, commands: v.commands };
}

const PRESET_TECH_COMBOS = DATA.presetTechCombos;

// Agent labels
function getAgentLabel(key, zh) {
  const info = DATA.agentLabels[key];
  if (!info) return key;
  return zh ? (info.zh || info.en) : (info.en || info.zh);
}

// ── Tech stack helpers ──────────────────────────────────────────────────
const FRONTEND_STACKS = {};
for (const [k, v] of Object.entries(DATA.frontendStacks)) {
  FRONTEND_STACKS[k] = { label: v.label, zhLabel: v.zhLabel, framework: v.framework,
    build: v.build, dev: v.dev, lint: v.lint, port: v.port, structure: v.structure };
}
const BACKEND_STACKS = {};
for (const [k, v] of Object.entries(DATA.backendStacks)) {
  BACKEND_STACKS[k] = { label: v.label, zhLabel: v.zhLabel, framework: v.framework,
    packageManager: v.packageManager, build: v.build, test: v.test, lint: v.lint,
    run: v.run, apiPort: v.apiPort, nodeVersion: v.nodeVersion, structure: v.structure };
}

function getStackLabel(stackKey, zh) {
  if (!stackKey) return '';
  const fe = FRONTEND_STACKS[stackKey];
  if (fe) return zh ? (fe.zhLabel || fe.label) : fe.label;
  const be = BACKEND_STACKS[stackKey];
  if (be) return zh ? (be.zhLabel || be.label) : be.label;
  return stackKey;
}

function resolveTargetDir() {
  return process.cwd();
}

async function getInteractiveChoices(preset) {
  const presetOverrides = getPresetQuestions(preset);
  const questions = getQuestions(preset);

  const mergedQuestions = questions.map(q => {
    if (presetOverrides[q.name] !== undefined) {
      return { ...q, default: presetOverrides[q.name] };
    }
    return q;
  });

  return inquirer.prompt(mergedQuestions);
}

export async function runInit(options) {
  const { preset = 'fullstack', yes = false, force = false, dryRun = false, lang = 'en' } = options;
  const targetDir = resolveTargetDir();
  const claudeDir = join(targetDir, '.claude');
  const zh = lang === 'zh';
  const nonInteractive = yes || dryRun;

  if (!dryRun && existsSync(claudeDir) && !force) {
    const msg = zh ? '.claude/ 已存在，是否覆盖？' : '.claude/ already exists. Overwrite?';
    const { proceed } = await inquirer.prompt([
      { type: 'confirm', name: 'proceed', message: msg, default: false },
    ]);
    if (!proceed) { console.log(zh ? '已取消。' : 'Aborted.'); process.exit(0); }
  }

  if (!dryRun && existsSync(claudeDir) && force) {
    await backupFile(claudeDir);
  }

  let choices;
  if (nonInteractive) {
    const config = PRESET_CONFIGS[preset] || PRESET_CONFIGS.fullstack;
    choices = {
      includeClaudeMd: true,
      agents: config.agents,
      commands: config.commands,
      includeDecisionLog: true,
      includeProjectBoundaries: true,
      includeSafetyRules: true,
      includeQualityProfile: true,
      qualityProfile: 'standard',
      includeIgnoreRules: true,
      includeTeamGuidelines: true,
      includeRefactorWorkflow: preset === 'refactor',
    };
  } else {
    // Interactive flow: preset → agents → (tech stack) → commands → confirm
    const cfg = PRESET_CONFIGS[preset] || PRESET_CONFIGS.fullstack;
    const combos = PRESET_TECH_COMBOS[preset] || [];

    // Step 1: Agents
    let selectedAgents;
    if (preset === 'all') {
      selectedAgents = cfg.agents;
    } else if (preset === 'custom') {
      const agentChoices = Object.keys(DATA.agentLabels).map(k => ({
        name: getAgentLabel(k, zh), value: k, checked: false,
      }));
      const result = await inquirer.prompt([
        { type: 'checkbox', name: 'agents', message: zh ? '选择子代理:' : 'Select sub-agents:',
          pageSize: 13, choices: agentChoices },
      ]);
      selectedAgents = result.agents;
    } else {
      const agentChoices = Object.keys(DATA.agentLabels).map(k => ({
        name: getAgentLabel(k, zh), value: k, checked: cfg.agents.includes(k),
      }));
      const result = await inquirer.prompt([
        { type: 'checkbox', name: 'agents', message: zh ? '选择子代理:' : 'Select sub-agents:',
          pageSize: 13, choices: agentChoices },
      ]);
      selectedAgents = result.agents;
    }

    // Step 2: Tech stack combo (non-custom presets)
    let techComboId;
    if (combos.length > 0) {
      const comboChoices = combos.map(c => ({
        name: zh ? c.zhDesc : c.desc, value: c.id,
      }));
      const result = await inquirer.prompt([
        { type: 'list', name: 'techCombo', message: zh ? '选择技术栈组合:' : 'Select tech stack combo:',
          pageSize: Math.min(combos.length, 10), choices: comboChoices },
      ]);
      techComboId = result.techCombo;
    }

    // Step 3: Commands
    const cmdResult = await inquirer.prompt([
      { type: 'checkbox', name: 'commands', message: zh ? '选择快捷命令:' : 'Select commands:',
        choices: [
          { name: zh ? '/review — 代码审查' : '/review', value: 'review', checked: cfg.commands.includes('review') },
          { name: zh ? '/test — 运行测试' : '/test', value: 'test', checked: cfg.commands.includes('test') },
          { name: zh ? '/deploy — 部署' : '/deploy', value: 'deploy', checked: cfg.commands.includes('deploy') },
        ]},
    ]);

    // Step 4: Summary and confirm
    console.log(zh ? '\n── 配置摘要 ──' : '\n── Summary ──');
    const summaryNames = selectedAgents.map(a => getAgentLabel(a, zh));
    console.log((zh ? '  代理' : '  Agents') + ` (${selectedAgents.length}): ` + (summaryNames.length > 0 ? summaryNames.join(', ') : (zh ? '无' : 'none')));
    if (techComboId) {
      const combo = combos.find(c => c.id === techComboId);
      console.log((zh ? '  技术栈: ' : '  Tech stack: ') + (combo ? (zh ? combo.zhDesc : combo.desc) : techComboId));
    }
    const cmdDisplay = cmdResult.commands.length > 0 ? cmdResult.commands.join(', ') : (zh ? '无' : 'none');
    console.log((zh ? '  命令' : '  Commands') + ` (${cmdResult.commands.length}): ` + cmdDisplay);

    const { confirm } = await inquirer.prompt([
      { type: 'confirm', name: 'confirm', message: zh ? '确认生成配置？' : 'Generate configuration?', default: true },
    ]);
    if (!confirm) { console.log(zh ? '已取消。' : 'Aborted.'); process.exit(0); }

    choices = {
      includeClaudeMd: true,
      agents: selectedAgents,
      commands: cmdResult.commands,
      includeDecisionLog: true,
      includeProjectBoundaries: true,
      includeSafetyRules: true,
      includeQualityProfile: true,
      qualityProfile: 'standard',
      includeIgnoreRules: true,
      includeTeamGuidelines: true,
      includeRefactorWorkflow: preset === 'refactor',
    };
    if (techComboId) choices.techCombo = techComboId;
  }

  const files = await generateConfig({
    targetDir, claudeDir, preset,
    includeClaudeMd: choices.includeClaudeMd !== false,
    agents: choices.agents,
    commands: choices.commands,
    lang,
    dryRun, force,
    includeDecisionLog: choices.includeDecisionLog !== false,
    includeProjectBoundaries: choices.includeProjectBoundaries !== false,
    includeSafetyRules: choices.includeSafetyRules !== false,
    includeQualityProfile: choices.includeQualityProfile !== false,
    qualityProfile: choices.qualityProfile || 'standard',
    includeIgnoreRules: choices.includeIgnoreRules !== false,
    includeTeamGuidelines: choices.includeTeamGuidelines !== false,
    includeRefactorWorkflow: choices.includeRefactorWorkflow === true,
  });

  if (dryRun) {
    console.log(zh ? '\n[预览模式] 将创建以下文件:' : '\n[Dry Run] Would create:');
    for (const f of files) console.log(`  - ${f}`);
    return;
  }

  console.log(`\n${zh ? '配置已生成在 ' : 'Configuration generated in '}${claudeDir}/`);
  console.log(zh ? '已创建文件:' : 'Files created:');
  for (const f of files) console.log(`  - ${f}`);
  console.log(zh ? '\n完成。Claude Code 项目已配置好。' : '\nDone. Claude Code is now configured for this project.');
}

// ── Welcome screen ───────────────────────────────────────────────────────
async function showWelcome() {
  const pkgPath = join(__dirname, '..', '..', 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));

  console.log('\n============================================');
  console.log('  Claude Config Generator  v' + pkg.version);
  console.log('============================================\n');

  const { lang } = await inquirer.prompt([
    { type: 'list', name: 'lang', message: 'Select language / 选择语言:',
      choices: [{ name: '中文', value: 'zh' }, { name: 'English', value: 'en' }] },
  ]);

  const zh = lang === 'zh';
  console.log(zh
    ? '为 Claude Code 项目自动生成 .claude/ 配置目录。\n'
    : 'Generate .claude/ configuration for Claude Code projects.\n');

  const { action } = await inquirer.prompt([
    { type: 'list', name: 'action', message: zh ? '请选择操作:' : 'What would you like to do?',
      choices: [
        { name: zh ? '生成配置（交互式）' : 'Generate configuration (interactive)', value: 'init' },
        { name: zh ? '查看用法说明' : 'Show usage help', value: 'help' },
        { name: zh ? '退出' : 'Exit', value: 'exit' },
      ]},
  ]);

  if (action === 'exit') {
    console.log(zh ? '再见！\n' : 'Goodbye!\n');
    process.exit(0);
  }

  if (action === 'help') {
    console.log(zh ? '\n用法:' : '\nUsage:');
    console.log('  claude-config-generator init');
    console.log('  claude-config-generator init --preset fullstack --yes');
    console.log('  claude-config-generator init --preset backend --dry-run');
    console.log('  claude-config-generator init --force\n');
    console.log(zh
      ? '预设: fullstack | backend | cli | frontend | embedded | mobile | refactor | all | custom'
      : 'Presets: fullstack | backend | cli | frontend | embedded | mobile | refactor | all | custom');
    console.log(zh ? '选项: --yes  --force  --dry-run --lang zh|en\n' : 'Options: --yes  --force  --dry-run --lang zh|en\n');
    console.log(zh ? '预设详情:' : 'Preset details:');
    for (const [pk, p] of Object.entries(PRESET_CONFIGS)) {
      console.log(`  ${pk} — ${p.agents.length} agents, ${p.commands.length} commands`);
    }
    console.log('============================================');
    return showWelcome();
  }

  if (action === 'init') {
    const presetChoices = Object.entries(PRESET_CONFIGS).map(([k, p]) => ({
      name: zh
        ? `${p.name} — ${p.agents.length} 个代理，${p.commands.length} 个命令`
        : `${p.name} (${p.agents.length} agents, ${p.commands.length} commands)`,
      value: k,
    }));
    const { preset } = await inquirer.prompt([
      { type: 'list', name: 'preset', message: zh ? '选择预设模板:' : 'Select a preset template:',
        pageSize: 9, choices: presetChoices },
    ]);
    await runInit({ preset, yes: false, force: false, dryRun: false, lang });
    console.log('\n============================================');
    console.log(zh ? '按 Enter 键退出...' : 'Press Enter to exit...');
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', () => process.exit(0));
  }
}

export { PRESET_CONFIGS, showWelcome };