import inquirer from 'inquirer';
import { existsSync } from 'fs';
import { join } from 'path';
import { generateConfig } from '../generators/config-generator.js';
import { backupFile } from '../utils/backup.js';
import { getQuestions, getPresetQuestions } from '../prompts/questions.js';

const PRESET_CONFIGS = {
  fullstack: {
    name: 'Fullstack',
    agents: [
      'code-reviewer', 'debugger', 'architect', 'tester',
      'frontend-developer', 'backend-developer', 'ui-ux-designer',
      'devops-engineer', 'database-specialist',
    ],
    commands: ['review', 'test', 'deploy'],
  },
  backend: {
    name: 'Backend',
    agents: [
      'code-reviewer', 'debugger', 'architect',
      'backend-developer', 'database-specialist', 'devops-engineer',
    ],
    commands: ['review', 'test', 'deploy'],
  },
  cli: {
    name: 'CLI Tool',
    agents: ['code-reviewer', 'debugger', 'tester'],
    commands: ['review', 'test'],
  },
  frontend: {
    name: 'Frontend',
    agents: [
      'frontend-developer', 'ui-ux-designer', 'code-reviewer',
      'debugger', 'tester', 'project-coordinator', 'documentation-writer',
    ],
    commands: ['review', 'test', 'deploy'],
  },
  embedded: {
    name: 'Embedded',
    agents: [
      'code-reviewer', 'debugger', 'architect', 'tester',
      'embedded-developer', 'devops-engineer', 'documentation-writer',
    ],
    commands: ['review', 'test'],
  },
  mobile: {
    name: 'Mobile',
    agents: [
      'code-reviewer', 'debugger', 'architect', 'tester',
      'mobile-developer', 'ui-ux-designer', 'project-coordinator',
    ],
    commands: ['review', 'test', 'deploy'],
  },
  refactor: {
    name: 'Refactor',
    agents: [
      'code-reviewer', 'debugger', 'architect', 'tester',
      'project-coordinator', 'documentation-writer',
    ],
    commands: ['review', 'test'],
  },
  all: {
    name: 'All',
    agents: [
      'code-reviewer', 'debugger', 'architect', 'tester',
      'frontend-developer', 'backend-developer', 'ui-ux-designer',
      'devops-engineer', 'database-specialist',
      'project-coordinator', 'documentation-writer',
      'embedded-developer', 'mobile-developer',
    ],
    commands: ['review', 'test', 'deploy'],
  },
};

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

  // --dry-run implies non-interactive mode with preset defaults
  const nonInteractive = yes || dryRun;

  if (!dryRun && existsSync(claudeDir) && !force) {
    const { proceed } = await inquirer.prompt([
      { type: 'confirm', name: 'proceed', message: '.claude/ already exists. Overwrite?', default: false },
    ]);
    if (!proceed) { console.log('Aborted.'); process.exit(0); }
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
      includeGeneralPrompt: true,
      includeTeamGuidelines: true,
      includeRefactorWorkflow: preset === 'refactor',
    };
  } else {
    choices = await getInteractiveChoices(preset);
    // Convert enhancements checkbox array to individual boolean flags
    const enhancementSet = new Set(choices.enhancements || []);
    choices.includeDecisionLog = enhancementSet.has('decisionLog');
    choices.includeProjectBoundaries = enhancementSet.has('projectBoundaries');
    choices.includeSafetyRules = enhancementSet.has('safetyRules');
    choices.includeGeneralPrompt = enhancementSet.has('generalPrompt');
    choices.includeTeamGuidelines = enhancementSet.has('teamGuidelines');
    choices.includeRefactorWorkflow = enhancementSet.has('refactorWorkflow');

    const { confirm } = await inquirer.prompt([
      { type: 'confirm', name: 'confirm', message: 'Generate configuration with these selections?', default: true },
    ]);
    if (!confirm) { console.log('Aborted.'); process.exit(0); }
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
    includeGeneralPrompt: choices.includeGeneralPrompt !== false,
    includeTeamGuidelines: choices.includeTeamGuidelines !== false,
    includeRefactorWorkflow: choices.includeRefactorWorkflow === true,
  });

  if (dryRun) {
    console.log('\n[Dry Run] Would create:');
    for (const f of files) console.log(`  - ${f}`);
    return;
  }

  console.log(`\nConfiguration generated in ${claudeDir}/`);
  console.log('Files created:');
  for (const f of files) console.log(`  - ${f}`);
  console.log('\nDone. Claude Code is now configured for this project.');
}

export { PRESET_CONFIGS };
