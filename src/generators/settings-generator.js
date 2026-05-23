import path from 'path';
import fs from 'fs-extra';
import { renderTemplateFile, ensureWrite } from '../utils/template.js';

/**
 * Preset-specific overrides applied on top of the rendered settings.
 */
const PRESET_OVERRIDES = {
  fullstack: {
    permissionLevel: 'default',
  },
  backend: {
    permissionLevel: 'default',
  },
  'cli-tool': {
    permissionLevel: 'full',
  },
  embedded: {
    permissionLevel: 'full',
  },
  mobile: {
    permissionLevel: 'default',
  },
  refactor: {
    permissionLevel: 'default',
  },
};

/**
 * Generates .claude/settings.local.json from the settings template.
 *
 * @param {Object} variables - Template variables (must include projectType, defaultModel, etc.)
 * @param {string} templatesDir - Path to the package templates directory
 * @param {string} outputDir - Target project output directory
 * @param {string} [lang='en'] - Language code for template selection
 * @returns {Promise<string>} Path to the written file
 */
export async function generateSettings(variables, templatesDir, outputDir, lang = 'en') {
  // Try language-specific template first
  const candidates = lang === 'zh'
    ? ['settings.json.zh.template', 'settings.json.template']
    : ['settings.json.template'];

  let settings = {};
  let rendered = null;

  for (const candidate of candidates) {
    const templatePath = path.join(templatesDir, candidate);
    if (await fs.pathExists(templatePath)) {
      rendered = await renderTemplateFile(templatePath, variables);
      break;
    }
  }

  if (rendered) {
    settings = JSON.parse(rendered);
  } else {
    // Default settings when no template exists
    settings = {
      model: variables.defaultModel || 'claude-sonnet-4-6',
      projectType: variables.projectType || 'library',
    };
  }

  // Apply preset-specific overrides
  const preset = variables.projectType;
  if (preset && PRESET_OVERRIDES[preset]) {
    settings = { ...settings, ...PRESET_OVERRIDES[preset] };
  }

  const outputPath = path.join(outputDir, '.claude', 'settings.local.json');
  await ensureWrite(outputPath, JSON.stringify(settings, null, 2) + '\n');
  return outputPath;
}
