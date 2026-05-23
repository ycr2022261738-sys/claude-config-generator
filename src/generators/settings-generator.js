import path from 'path';
import fs from 'fs-extra';
import { renderTemplateFile, ensureWrite } from '../utils/template.js';

/**
 * Preset-specific overrides applied on top of the rendered settings.
 */
const PRESET_OVERRIDES = {
  fullstack: { permissionLevel: 'default' },
  backend: { permissionLevel: 'default' },
  'cli-tool': { permissionLevel: 'full' },
  embedded: { permissionLevel: 'full' },
  mobile: { permissionLevel: 'default' },
  refactor: { permissionLevel: 'default' },
};

/**
 * Generates .claude/settings.json and .claude/settings.local.json.
 *
 * @param {Object} variables - Template variables
 * @param {string} templatesDir - Path to the package templates directory
 * @param {string} outputDir - Target project output directory
 * @param {string} [lang='en'] - Language code for template selection
 * @returns {Promise<string[]>} Paths to the written files
 */
export async function generateSettings(variables, templatesDir, outputDir, lang = 'en') {
  const claudeDir = path.join(outputDir, '.claude');
  const results = [];

  // ── settings.json (committed) ──
  const candidates = lang === 'zh'
    ? ['settings.json.zh.template', 'settings.json.template']
    : ['settings.json.template'];

  let settings = {};

  for (const candidate of candidates) {
    const templatePath = path.join(templatesDir, candidate);
    if (await fs.pathExists(templatePath)) {
      const rendered = await renderTemplateFile(templatePath, variables);
      settings = JSON.parse(rendered);
      break;
    }
  }

  if (Object.keys(settings).length === 0) {
    settings = {
      model: variables.defaultModel || 'claude-sonnet-4-6',
      permissions: {
        allow: ['Read', 'Edit', 'Glob', 'Grep', 'Bash', 'Write', 'NotebookEdit'],
        deny: [],
        custom: {
          bash: {
            allow_patterns: ['npm', 'node', 'git', 'curl', 'docker'],
            deny_patterns: ['rm -rf /', 'rm -rf ~', '> /dev/sda', 'mkfs.*', 'dd.*'],
          },
        },
      },
    };
  }

  // Apply preset-specific overrides
  const preset = variables.projectType;
  if (preset && PRESET_OVERRIDES[preset]) {
    settings = { ...settings, ...PRESET_OVERRIDES[preset] };
  }

  await ensureWrite(path.join(claudeDir, 'settings.json'), JSON.stringify(settings, null, 2) + '\n');
  results.push('.claude/settings.json');

  // ── settings.local.json (personal, gitignored) ──
  let localSettings = {};
  const localCandidates = ['settings.local.json.template'];

  for (const candidate of localCandidates) {
    const templatePath = path.join(templatesDir, candidate);
    if (await fs.pathExists(templatePath)) {
      const rendered = await renderTemplateFile(templatePath, variables);
      localSettings = JSON.parse(rendered);
      break;
    }
  }

  if (Object.keys(localSettings).length > 0) {
    await ensureWrite(path.join(claudeDir, 'settings.local.json'), JSON.stringify(localSettings, null, 2) + '\n');
    results.push('.claude/settings.local.json');
  }

  return results;
}
