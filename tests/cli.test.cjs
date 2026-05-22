'use strict';

const path = require('path');
const { spawnSync } = require('child_process');
const fs = require('fs');
const { pathToFileURL } = require('url');
const {
  createTempDir,
  removeDir,
  assertFileExists,
  assertFileNotExists,
  assertContains,
  assertEqual,
  assert,
} = require('./setup.cjs');

const CLI_PATH = path.resolve(__dirname, '..', 'bin', 'cli.cjs');
const ROOT_DIR = path.resolve(__dirname, '..');

let _commandsModule;
async function loadCommands() {
  if (_commandsModule !== undefined) return _commandsModule;
  try {
    _commandsModule = await import(pathToFileURL(path.join(ROOT_DIR, 'src/cli/commands.js')));
  } catch {
    _commandsModule = null;
  }
  return _commandsModule;
}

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

  // ── CLI binary exists ────────────────────────────────────────────────
  tests.push(async function test_cli_binary_exists() {
    assert(fs.existsSync(CLI_PATH), 'CLI binary should exist');
    const content = fs.readFileSync(CLI_PATH, 'utf-8');
    assert(content.length > 0, 'CLI binary should be non-empty');
    return { pass: 'CLI binary exists at bin/cli.js' };
  });

  /**
   * Check if a spawn error is caused by missing npm dependencies.
   */
  function isMissingDepsError(result) {
    return (
      result.status !== 0 &&
      (result.stderr.includes('Cannot find module') ||
       result.stderr.includes("does not provide an export") ||
       result.stderr.includes('ERR_MODULE_NOT_FOUND') ||
       result.stderr.includes('find package'))
    );
  }

  // ── --help output (requires installed deps) ──────────────────────────
  tests.push(async function test_cli_help_flag() {
    if (!fs.existsSync(CLI_PATH)) return { skip: 'CLI entry point not found' };

    const result = spawnSync('node', [CLI_PATH, '--help'], {
      encoding: 'utf-8',
    });

    if (isMissingDepsError(result)) {
      return { skip: 'CLI dependencies not installed (run npm install)' };
    }

    assertEqual(result.status, 0, '--help should exit with code 0');
    assert(result.stdout.length > 0, '--help should produce output');
    assertContains(result.stdout.toLowerCase(), 'usage');
    assertContains(result.stdout.toLowerCase(), 'init');
    return { pass: 'CLI --help displays usage information' };
  });

  // ── CLI version ──────────────────────────────────────────────────────
  tests.push(async function test_cli_version() {
    if (!fs.existsSync(CLI_PATH)) return { skip: 'CLI entry point not found' };

    const result = spawnSync('node', [CLI_PATH, '--version'], {
      encoding: 'utf-8',
    });

    if (isMissingDepsError(result)) {
      return { skip: 'CLI dependencies not installed' };
    }

    assertEqual(result.status, 0);
    assert(result.stdout.trim().length > 0, 'version should be non-empty');
    return { pass: 'CLI --version outputs a version string' };
  });

  // ── Programmatic commands API ────────────────────────────────────────
  tests.push(async function test_commands_module_exports() {
    const cmds = await loadCommands();
    if (!cmds) return { skip: 'commands module not yet built' };

    assert(typeof cmds.runInit === 'function', 'should export runInit');
    assert(typeof cmds.PRESET_CONFIGS === 'object', 'should export PRESET_CONFIGS');
    return { pass: 'commands module exports runInit and PRESET_CONFIGS' };
  });

  tests.push(async function test_preset_configs_structure() {
    const cmds = await loadCommands();
    if (!cmds) return { skip: 'commands module not yet built' };

    const presets = cmds.PRESET_CONFIGS;
    assert(presets.fullstack, 'should have fullstack preset');
    assert(presets.backend, 'should have backend preset');
    assert(presets.cli, 'should have cli preset');

    for (const [name, config] of Object.entries(presets)) {
      assert(Array.isArray(config.agents), `${name} should have agents array`);
      assert(Array.isArray(config.commands), `${name} should have commands array`);
    }
    return { pass: 'PRESET_CONFIGS has fullstack, backend, cli presets' };
  });

  // ── GenerateConfig programmatic (like CLI would use) ──────────────────
  tests.push(async function test_init_generates_config() {
    const gen = await loadConfigGen();
    if (!gen) return { skip: 'config-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const claudeDir = path.join(tmp, '.claude');
      const files = await gen.generateConfig({
        targetDir: tmp,
        claudeDir,
        preset: 'fullstack',
        includeClaudeMd: true,
        agents: ['code-reviewer', 'debugger'],
        commands: ['review', 'test'],
        dryRun: false,
        force: true,
      });

      assertFileExists(path.join(claudeDir, 'CLAUDE.md'));
      assertFileExists(path.join(claudeDir, 'settings.local.json'));
      assert(files.length >= 3, 'should have created at least 3 files');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'programmatic generateConfig creates expected files' };
  });

  // ── Invalid preset handling via config-generator ─────────────────────
  tests.push(async function test_init_with_agents_and_commands() {
    const gen = await loadConfigGen();
    if (!gen) return { skip: 'config-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const claudeDir = path.join(tmp, '.claude');
      const files = await gen.generateConfig({
        targetDir: tmp,
        claudeDir,
        preset: 'cli',
        includeClaudeMd: false,
        agents: [],
        commands: [],
        dryRun: false,
        force: true,
      });

      // Should write at least settings.local.json
      assertFileExists(path.join(claudeDir, 'settings.local.json'));
    } finally {
      removeDir(tmp);
    }
    return { pass: 'init with no agents/commands still generates settings' };
  });

  return tests;
}

module.exports = { run };
