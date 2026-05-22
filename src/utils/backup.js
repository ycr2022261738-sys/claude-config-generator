import fs from 'fs-extra';
import { dirname, basename, join } from 'path';

/**
 * Backs up a file or directory by appending .bak with a timestamp.
 * @param {string} filePath - Path to the file or directory to back up.
 * @returns {string} The path to the backup.
 */
export function backupFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const parentDir = dirname(filePath);
  const base = basename(filePath);
  const backupPath = join(parentDir, `${base}.bak.${ts}`);

  fs.copySync(filePath, backupPath);

  console.log(`Backed up ${filePath} → ${backupPath}`);
  return backupPath;
}

/**
 * Restores a file or directory from a .bak backup.
 * @param {string} backupPath - Path to the backup file or directory.
 * @param {string} originalPath - Target path to restore to.
 */
export function restoreBackup(backupPath, originalPath) {
  if (!fs.existsSync(backupPath)) {
    console.error(`Backup not found: ${backupPath}`);
    return false;
  }

  fs.moveSync(backupPath, originalPath, { overwrite: true });
  console.log(`Restored ${backupPath} → ${originalPath}`);
  return true;
}
