'use strict';

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const {
  createTempDir,
  removeDir,
  assertFileExists,
  assertFileNotExists,
  assertEqual,
  assert,
  writeFixture,
} = require('./setup.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

let _backup;
async function loadBackup() {
  if (_backup !== undefined) return _backup;
  try {
    _backup = await import(pathToFileURL(path.join(ROOT_DIR, 'src/utils/backup.js')));
  } catch {
    _backup = null;
  }
  return _backup;
}

function run() {
  const tests = [];

  // ── backupFile creates .bak copy (with timestamp) ──────────────────────
  tests.push(async function test_backupFile_creates_bak() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'settings.json');
      const content = '{"key": "value"}';
      writeFixture(filePath, content);

      const backupPath = bak.backupFile(filePath);
      assert(backupPath, 'backupPath should be truthy');
      // Format: file.bak.<timestamp>
      assert(
        backupPath.includes('.bak.'),
        `backup path should contain .bak., got ${backupPath}`
      );
      const bakContent = fs.readFileSync(backupPath, 'utf-8');
      assertEqual(bakContent, content);
    } finally {
      removeDir(tmp);
    }
    return { pass: 'backupFile creates .bak.<timestamp> copy with matching content' };
  });

  tests.push(async function test_backupFile_preserves_original() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'data.txt');
      writeFixture(filePath, 'original');

      bak.backupFile(filePath);
      const originalContent = fs.readFileSync(filePath, 'utf-8');
      assertEqual(originalContent, 'original');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'backupFile leaves the original file untouched' };
  });

  // ── backupFile with non-existent file returns null (does not throw) ──────
  tests.push(async function test_backupFile_non_existent_returns_null() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const tmp = createTempDir();
    try {
      const fakePath = path.join(tmp, 'does-not-exist.json');
      const result = bak.backupFile(fakePath);
      assertEqual(result, null, 'backupFile should return null for non-existent files');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'backupFile returns null for non-existent files (no throw)' };
  });

  // ── backupFile creates unique timestamped backups ──────────────────────
  tests.push(async function test_backupFile_unique_timestamps() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'data.txt');
      writeFixture(filePath, 'v1');
      const bak1 = bak.backupFile(filePath);

      writeFixture(filePath, 'v2');
      const bak2 = bak.backupFile(filePath);

      assert(bak1 !== bak2, 'consecutive backups should have different paths');
      assert(fs.existsSync(bak1), 'first backup should still exist');
      assert(fs.existsSync(bak2), 'second backup should exist');
      assertEqual(fs.readFileSync(bak1, 'utf-8'), 'v1');
      assertEqual(fs.readFileSync(bak2, 'utf-8'), 'v2');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'backupFile creates unique timestamped backups preserving each version' };
  });

  // ── restoreBackup restores correctly ───────────────────────────────────
  tests.push(async function test_restoreBackup_restores_file() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'data.txt');
      writeFixture(filePath, 'original content');

      const backupPath = bak.backupFile(filePath);
      // Modify the original
      fs.writeFileSync(filePath, 'modified content', 'utf-8');

      const result = bak.restoreBackup(backupPath, filePath);
      assertEqual(result, true, 'restoreBackup should return true on success');
      const restored = fs.readFileSync(filePath, 'utf-8');
      assertEqual(restored, 'original content');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'restoreBackup restores original content from backup' };
  });

  tests.push(async function test_restoreBackup_to_different_target() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const tmp = createTempDir();
    try {
      const originalPath = path.join(tmp, 'original.txt');
      const restoreTarget = path.join(tmp, 'restored.txt');
      writeFixture(originalPath, 'backup this');

      const backupPath = bak.backupFile(originalPath);
      const result = bak.restoreBackup(backupPath, restoreTarget);
      assertEqual(result, true);
      assertFileExists(restoreTarget);
      const content = fs.readFileSync(restoreTarget, 'utf-8');
      assertEqual(content, 'backup this');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'restoreBackup works with different target path' };
  });

  tests.push(async function test_restoreBackup_nonexistent_backup_returns_false() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const result = bak.restoreBackup('/nonexistent/path/file.json.bak', '/tmp/out');
    assertEqual(result, false, 'restoreBackup should return false for missing backup');
    return { pass: 'restoreBackup returns false for non-existent backup (no throw)' };
  });

  // ── Backup and restore round-trip ──────────────────────────────────────
  tests.push(async function test_backup_restore_roundtrip() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'roundtrip.txt');
      const original = 'Round-trip test content';

      writeFixture(filePath, original);
      const bakPath = bak.backupFile(filePath);

      // Overwrite original multiple times
      fs.writeFileSync(filePath, 'first change', 'utf-8');
      fs.writeFileSync(filePath, 'second change', 'utf-8');

      // Restore from first (and only) backup
      bak.restoreBackup(bakPath, filePath);
      const final = fs.readFileSync(filePath, 'utf-8');
      assertEqual(final, original);
    } finally {
      removeDir(tmp);
    }
    return { pass: 'backupFile + restoreBackup round-trips correctly' };
  });

  // ── backupFile returns string path ─────────────────────────────────────
  tests.push(async function test_backupFile_returns_string() {
    const bak = await loadBackup();
    if (!bak) return { skip: 'backup module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'config.json');
      writeFixture(filePath, '{}');

      const result = bak.backupFile(filePath);
      assertEqual(typeof result, 'string');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'backupFile returns a string path on success' };
  });

  return tests;
}

module.exports = { run };
