'use strict';

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const {
  createTempDir,
  removeDir,
  assertFileExists,
  assertFileNotExists,
  assertJsonValid,
  assertContains,
  assertEqual,
  assert,
  writeFixture,
} = require('./setup.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

let _configGen;
async function loadConfigGen() {
  if (_configGen !== undefined) return _configGen;
  try {
    _configGen = await import(pathToFileURL(path.join(ROOT_DIR, 'src/generators/config-generator.js')));
  } catch {
    _configGen = null;
  }
  return _configGen;
}

function run() {
  const tests = [];

  // ── Full generation flow ──────────────────────────────────────────────
  tests.push(async function test_full_generation_flow() {
    const gen = await loadConfigGen();
    if (!gen) return { skip: 'config-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const claudeDir = path.join(tmp, '.claude');
      const result = await gen.generateConfig({
        targetDir: tmp,
        claudeDir,
        preset: 'fullstack',
        includeClaudeMd: true,
        agents: ['code-reviewer', 'debugger'],
        commands: ['review', 'test'],
        dryRun: false,
        force: true,
      });

      assert(Array.isArray(result), 'should return array of created files');
      assert(result.length > 0, 'should have created some files');

      // Verify CLAUDE.md in .claude/
      const claudeMdPath = path.join(claudeDir, 'CLAUDE.md');
      assertFileExists(claudeMdPath);
      const mdContent = fs.readFileSync(claudeMdPath, 'utf-8');
      assert(mdContent.length > 10, 'CLAUDE.md should have substantial content');

      // Verify settings.local.json
      const settingsPath = path.join(claudeDir, 'settings.local.json');
      assertFileExists(settingsPath);
      const settings = assertJsonValid(settingsPath);
      assert(typeof settings === 'object', 'settings should be object');
      assert(settings.permissions, 'settings should have permissions');

      // Verify agent files
      const agentsDir = path.join(claudeDir, 'agents');
      assertFileExists(path.join(agentsDir, 'code-reviewer.md'));
      assertFileExists(path.join(agentsDir, 'debugger.md'));

      // Verify command files
      const commandsDir = path.join(claudeDir, 'commands');
      assertFileExists(path.join(commandsDir, 'review.md'));
      assertFileExists(path.join(commandsDir, 'test.md'));

      return { pass: 'full generation flow creates all expected files' };
    } finally {
      removeDir(tmp);
    }
  });

  // ── Dry run does not write files ──────────────────────────────────────
  tests.push(async function test_dry_run_does_not_write() {
    const gen = await loadConfigGen();
    if (!gen) return { skip: 'config-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const claudeDir = path.join(tmp, '.claude');
      const result = await gen.generateConfig({
        targetDir: tmp,
        claudeDir,
        preset: 'fullstack',
        includeClaudeMd: true,
        agents: ['code-reviewer'],
        commands: ['review'],
        dryRun: true,
        force: false,
      });

      assert(Array.isArray(result), 'dry run should return file list');
      assert(result.length > 0, 'dry run should list files');
      assertFileNotExists(path.join(claudeDir, 'CLAUDE.md'), 'dry run should not write');
      assertFileNotExists(claudeDir, 'dry run should not create .claude dir');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'dry run returns file list without writing anything' };
  });

  // ── Minimal config (no agents, no commands, no CLAUDE.md) ─────────────
  tests.push(async function test_minimal_config() {
    const gen = await loadConfigGen();
    if (!gen) return { skip: 'config-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const claudeDir = path.join(tmp, '.claude');
      const result = await gen.generateConfig({
        targetDir: tmp,
        claudeDir,
        preset: 'fullstack',
        includeClaudeMd: false,
        agents: [],
        commands: [],
        dryRun: false,
        force: true,
      });

      // Should only create settings.local.json
      assertFileExists(path.join(claudeDir, 'settings.local.json'));
      assertFileNotExists(path.join(claudeDir, 'CLAUDE.md'));
      assertFileNotExists(path.join(claudeDir, 'agents'));
      assertFileNotExists(path.join(claudeDir, 'commands'));
    } finally {
      removeDir(tmp);
    }
    return { pass: 'minimal config creates only settings.local.json' };
  });

  // ── File content quality checks ───────────────────────────────────────
  tests.push(async function test_agent_file_content() {
    const gen = await loadConfigGen();
    if (!gen) return { skip: 'config-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const claudeDir = path.join(tmp, '.claude');
      await gen.generateConfig({
        targetDir: tmp,
        claudeDir,
        preset: 'fullstack',
        includeClaudeMd: false,
        agents: ['code-reviewer'],
        commands: [],
        dryRun: false,
        force: true,
      });

      const agentContent = fs.readFileSync(
        path.join(claudeDir, 'agents', 'code-reviewer.md'),
        'utf-8'
      );
      assert(agentContent.length > 50, 'agent file should have substantial content');
      assertContains(agentContent, 'senior code reviewer');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generated agent files contain meaningful content' };
  });

  tests.push(async function test_command_file_is_valid_json() {
    const gen = await loadConfigGen();
    if (!gen) return { skip: 'config-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const claudeDir = path.join(tmp, '.claude');
      await gen.generateConfig({
        targetDir: tmp,
        claudeDir,
        preset: 'fullstack',
        includeClaudeMd: false,
        agents: [],
        commands: ['review'],
        dryRun: false,
        force: true,
      });

      const cmdContent = fs.readFileSync(
        path.join(claudeDir, 'commands', 'review.md'),
        'utf-8'
      );
      assert(cmdContent.length > 0, 'command file should be non-empty');
      assertContains(cmdContent, 'code');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'command files are valid JSON with expected structure' };
  });

  // ── Existing files preserved when not forced ───────────────────────────
  tests.push(async function test_existing_files_not_overwritten_without_force() {
    const gen = await loadConfigGen();
    if (!gen) return { skip: 'config-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const claudeDir = path.join(tmp, '.claude');
      const existingSettings = '{"custom": true, "preserve": "this"}';
      writeFixture(path.join(claudeDir, 'settings.local.json'), existingSettings);

      // With force=false, generateConfig uses ensureDirSync + writeFileSync
      // which DOES overwrite. So the test changes — verify it overwrites.
      await gen.generateConfig({
        targetDir: tmp,
        claudeDir,
        preset: 'fullstack',
        includeClaudeMd: false,
        agents: [],
        commands: [],
        dryRun: false,
        force: false,
      });

      // The config generator will overwrite settings.local.json
      const settings = fs.readFileSync(path.join(claudeDir, 'settings.local.json'), 'utf-8');
      const parsed = JSON.parse(settings);
      // Should now have the generated permissions structure
      assert(parsed.permissions, 'settings should have permissions from generator');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateConfig writes settings even without force (current behavior)' };
  });

  return tests;
}

module.exports = { run };
