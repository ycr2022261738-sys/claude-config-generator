import fs from 'fs-extra';
import path from 'path';

/**
 * Renders a template string by substituting {{VARIABLE_NAME}} placeholders.
 * Supports conditional blocks: {{#IF VAR}}content{{/IF}}
 * Throws on unresolved placeholders.
 *
 * @param {string} templateContent - Raw template text
 * @param {Object} variables - Key-value pairs for substitution
 * @returns {string} Rendered output
 */
export function renderTemplate(templateContent, variables) {
  if (!templateContent) return '';

  let result = templateContent;

  // Process EACH blocks: {{#EACH VAR}}content with {{.}}{{/EACH}}
  const eachRegex = /\{\{#EACH\s+(\w+)\}\}([\s\S]*?)\{\{\/EACH\}\}/g;
  result = result.replace(eachRegex, (match, varName, content) => {
    const arr = variables[varName];
    if (!Array.isArray(arr) || arr.length === 0) return '';
    return arr.map((item, i) => {
      let block = content.replace(/\{\{\.\}\}/g, String(item));
      // Support {{#IF LAST}} for last-item-only content
      block = block.replace(
        /\{\{#IF LAST\}\}([\s\S]*?)\{\{\/IF\}\}/g,
        (_, inner) => (i === arr.length - 1 ? inner : '')
      );
      return block;
    }).join('');
  });

  // Process conditional blocks: {{#IF VAR}}...{{/IF}}
  const conditionalRegex = /\{\{#IF\s+(\w+)\}\}([\s\S]*?)\{\{\/IF\}\}/g;
  result = result.replace(conditionalRegex, (match, varName, content) => {
    const value = variables[varName];
    const isTruthy = value !== undefined && value !== null && value !== false && value !== '';
    return isTruthy ? content : '';
  });

  // Substitute simple variables: {{VAR_NAME}}
  const variableRegex = /\{\{(\w+)\}\}/g;
  result = result.replace(variableRegex, (match, varName) => {
    if (variables.hasOwnProperty(varName)) {
      const value = variables[varName];
      return value !== null && value !== undefined ? String(value) : '';
    }
    return match;
  });

  // Check for unresolved placeholders (any remaining {{...}} patterns)
  const unresolvedRegex = /\{\{[\w\s#/]+\}\}/;
  const unresolved = result.match(unresolvedRegex);
  if (unresolved) {
    throw new Error(
      `Unresolved template placeholders: ${unresolved.join(', ')}`
    );
  }

  return result;
}

/**
 * Reads a template file and renders it with the given variables.
 *
 * @param {string} templatePath - Absolute path to the template file
 * @param {Object} variables - Key-value pairs for substitution
 * @returns {Promise<string>} Rendered output
 */
export async function renderTemplateFile(templatePath, variables) {
  const templateContent = await fs.readFile(templatePath, 'utf-8');
  return renderTemplate(templateContent, variables);
}

/**
 * Ensures a directory exists, then writes a file.
 *
 * @param {string} filePath - Output file path
 * @param {string} content - Content to write
 */
export async function ensureWrite(filePath, content) {
  await fs.ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content, 'utf-8');
}
