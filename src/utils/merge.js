import fsNode from 'fs';
import fs from 'fs-extra';
import inquirer from 'inquirer';

/**
 * Determines whether to overwrite an existing file.
 * If force is true, no prompt is shown.
 * @param {string} filePath - Path to the file to check.
 * @param {boolean} force - Force overwrite without prompting.
 * @returns {Promise<boolean>} True if the file should be overwritten.
 */
export async function shouldOverwrite(filePath, force = false) {
  if (!fsNode.existsSync(filePath)) {
    return true;
  }

  if (force) {
    return true;
  }

  const { overwrite } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'overwrite',
      message: `${filePath} already exists. Overwrite?`,
      default: false,
    },
  ]);

  return overwrite;
}

/**
 * Merges new configuration into an existing JSON config file.
 * Deep-merges objects and concatenates arrays without duplicates.
 * @param {object} existing - Existing configuration object.
 * @param {object} newContent - New configuration object to merge in.
 * @returns {object} Merged configuration.
 */
export function mergeConfig(existing, newContent) {
  const result = { ...existing };

  for (const [key, value] of Object.entries(newContent)) {
    if (key in result) {
      const existingValue = result[key];

      if (Array.isArray(existingValue) && Array.isArray(value)) {
        const merged = [...existingValue];
        for (const item of value) {
          if (!merged.includes(item)) {
            merged.push(item);
          }
        }
        result[key] = merged;
      } else if (
        typeof existingValue === 'object' &&
        existingValue !== null &&
        !Array.isArray(existingValue) &&
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value)
      ) {
        result[key] = mergeConfig(existingValue, value);
      } else {
        result[key] = value;
      }
    } else {
      result[key] = value;
    }
  }

  return result;
}
