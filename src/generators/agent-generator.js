import path from 'path';
import fs from 'fs-extra';
import { renderTemplateFile, ensureWrite } from '../utils/template.js';

/**
 * Maps agent names to their corresponding template filenames.
 */
const AGENT_TEMPLATE_MAP = {
  'code-reviewer': 'code-reviewer.md',
  'debugger': 'debugger.md',
  'architect': 'architect.md',
  'tester': 'tester.md',
};

/**
 * Generates agent configuration files inside .claude/agents/.
 *
 * @param {string[]} selectedAgents - Array of agent names to generate
 * @param {Object} variables - Template variables for substitution
 * @param {string} templatesDir - Path to the package templates directory
 * @param {string} outputDir - Target project output directory
 * @returns {Promise<string[]>} List of written file paths
 */
export async function generateAgents(
  selectedAgents,
  variables,
  templatesDir,
  outputDir
) {
  const agentsDir = path.join(templatesDir, 'agents');
  const outputAgentsDir = path.join(outputDir, '.claude', 'agents');
  const written = [];

  // Ensure the templates/agents directory exists before scanning
  const templatesExist = await fs.pathExists(agentsDir);
  if (!templatesExist) {
    return written;
  }

  for (const agentName of selectedAgents) {
    const templateFile = AGENT_TEMPLATE_MAP[agentName];
    if (!templateFile) {
      continue;
    }

    const templatePath = path.join(agentsDir, templateFile);
    const templateExists = await fs.pathExists(templatePath);
    if (!templateExists) {
      continue;
    }

    const rendered = await renderTemplateFile(templatePath, variables);
    const outputPath = path.join(outputAgentsDir, `${agentName}.md`);
    await ensureWrite(outputPath, rendered);
    written.push(outputPath);
  }

  return written;
}
