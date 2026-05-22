import path from 'path';
import fs from 'fs-extra';
import { renderTemplateFile, ensureWrite } from '../utils/template.js';

/**
 * Maps command names to their corresponding template filenames.
 */
const COMMAND_TEMPLATE_MAP = {
  review: 'review.md',
  test: 'test.md',
  deploy: 'deploy.md',
};

/**
 * Generates command configuration files inside .claude/commands/.
 *
 * @param {string[]} selectedCommands - Array of command names to generate
 * @param {Object} variables - Template variables for substitution
 * @param {string} templatesDir - Path to the package templates directory
 * @param {string} outputDir - Target project output directory
 * @returns {Promise<string[]>} List of written file paths
 */
export async function generateCommands(
  selectedCommands,
  variables,
  templatesDir,
  outputDir
) {
  const commandsDir = path.join(templatesDir, 'commands');
  const outputCommandsDir = path.join(outputDir, '.claude', 'commands');
  const written = [];

  // Ensure the templates/commands directory exists before scanning
  const templatesExist = await fs.pathExists(commandsDir);
  if (!templatesExist) {
    return written;
  }

  for (const commandName of selectedCommands) {
    const templateFile = COMMAND_TEMPLATE_MAP[commandName];
    if (!templateFile) {
      continue;
    }

    const templatePath = path.join(commandsDir, templateFile);
    const templateExists = await fs.pathExists(templatePath);
    if (!templateExists) {
      continue;
    }

    const rendered = await renderTemplateFile(templatePath, variables);
    const outputPath = path.join(outputCommandsDir, `${commandName}.md`);
    await ensureWrite(outputPath, rendered);
    written.push(outputPath);
  }

  return written;
}
