'use strict';

const path = require('path');
const fs = require('fs');
const {
  assertFileExists,
  assertJsonValid,
  assertEqual,
  assertContains,
  assert,
} = require('./setup.cjs');

const PRESETS_DIR = path.resolve(__dirname, '..', 'templates', 'presets');

// Agent names used in the codebase (templates + config-generator hardcoded agents)
const KNOWN_AGENTS = new Set([
  'code-reviewer',
  'debugger',
  'architect',
  'tester',
  'documentation-writer',
  'cli-tester',
  'db-specialist',
]);

// Commands defined in the codebase
const KNOWN_COMMANDS = new Set([
  'review',
  'test',
  'deploy',
  'lint',
  'migrate',
]);

function loadPresets() {
  if (!fs.existsSync(PRESETS_DIR)) return [];

  return fs
    .readdirSync(PRESETS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({
      name: f.replace('.json', ''),
      filePath: path.join(PRESETS_DIR, f),
    }));
}

function run() {
  const tests = [];

  // ── All preset JSON files are valid ────────────────────────────────────
  tests.push(function test_all_presets_are_valid_json() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found in templates/presets/' };

    for (const preset of presets) {
      const data = assertJsonValid(preset.filePath);
      assert(typeof data === 'object' && data !== null, `${preset.name} should be an object`);
    }
    return { pass: `All ${presets.length} preset files are valid JSON` };
  });

  // ── Presets have required fields ──────────────────────────────────────
  tests.push(function test_all_presets_have_required_fields() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    for (const preset of presets) {
      const data = JSON.parse(fs.readFileSync(preset.filePath, 'utf-8'));
      assert(data.preset_name, `preset ${preset.name} should have preset_name`);
      assert(data.description, `preset ${preset.name} should have description`);
      assert(
        Array.isArray(data.agents),
        `preset ${preset.name} should have agents array`
      );
      assert(
        Array.isArray(data.commands),
        `preset ${preset.name} should have commands array`
      );
    }
    return { pass: 'All presets have preset_name, description, agents, commands' };
  });

  // ── Each preset references known agents ───────────────────────────────
  tests.push(function test_preset_agents_are_known() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    for (const preset of presets) {
      const data = JSON.parse(fs.readFileSync(preset.filePath, 'utf-8'));
      for (const agent of data.agents) {
        assert(
          KNOWN_AGENTS.has(agent),
          `${preset.name} references unknown agent: ${agent}`
        );
      }
    }
    return { pass: 'All preset agent references map to known agent names' };
  });

  // ── Each preset references known commands ─────────────────────────────
  tests.push(function test_preset_commands_are_known() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    for (const preset of presets) {
      const data = JSON.parse(fs.readFileSync(preset.filePath, 'utf-8'));
      for (const cmd of data.commands) {
        assert(
          KNOWN_COMMANDS.has(cmd),
          `${preset.name} references unknown command: ${cmd}`
        );
      }
    }
    return { pass: 'All preset command references map to known command names' };
  });

  // ── Preset data shape ─────────────────────────────────────────────────
  tests.push(function test_preset_settings_is_object() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    for (const preset of presets) {
      const data = JSON.parse(fs.readFileSync(preset.filePath, 'utf-8'));
      assert(
        typeof data.settings === 'object' && data.settings !== null,
        `${preset.name} should have a settings object`
      );
    }
    return { pass: 'All presets have a settings object' };
  });

  // ── Fullstack has the most agents ─────────────────────────────────────
  tests.push(function test_fullstack_has_most_agents() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    const fullstackData = findPresetData(presets, 'fullstack');
    if (!fullstackData) return { skip: 'fullstack preset not found' };

    const fsCount = fullstackData.agents.length;
    for (const preset of presets) {
      if (preset.name === 'fullstack') continue;
      const data = JSON.parse(fs.readFileSync(preset.filePath, 'utf-8'));
      assert(
        fsCount >= data.agents.length,
        `fullstack (${fsCount}) should have >= agents than ${preset.name} (${data.agents.length})`
      );
    }
    return { pass: `fullstack preset (${fullstackData.agents.length} agents) has the most agents` };
  });

  // ── Fullstack has >= commands than others ─────────────────────────────
  tests.push(function test_fullstack_commands_count() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    const fullstackData = findPresetData(presets, 'fullstack');
    if (!fullstackData) return { skip: 'fullstack preset not found' };

    const fsCount = fullstackData.commands.length;
    for (const preset of presets) {
      if (preset.name === 'fullstack') continue;
      const data = JSON.parse(fs.readFileSync(preset.filePath, 'utf-8'));
      assert(
        fsCount >= data.commands.length,
        `fullstack (${fsCount}) should have >= commands than ${preset.name} (${data.commands.length})`
      );
    }
    return { pass: `fullstack preset has >= commands than all other presets` };
  });

  // ── CLI preset has fewer agents than fullstack ────────────────────────
  tests.push(function test_cli_has_fewer_agents_than_fullstack() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    const fullstackData = findPresetData(presets, 'fullstack');
    const cliData = findPresetData(presets, 'cli');

    if (!fullstackData || !cliData) return { skip: 'fullstack or cli preset not found' };

    assert(
      cliData.agents.length < fullstackData.agents.length,
      `cli (${cliData.agents.length}) should have fewer agents than fullstack (${fullstackData.agents.length})`
    );
    return { pass: 'cli preset has fewer agents than fullstack preset' };
  });

  // ── CLI has fewer or equal commands than fullstack ────────────────────
  tests.push(function test_cli_not_more_commands_than_fullstack() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    const fullstackData = findPresetData(presets, 'fullstack');
    const cliData = findPresetData(presets, 'cli');

    if (!fullstackData || !cliData) return { skip: 'fullstack or cli preset not found' };

    assert(
      cliData.commands.length <= fullstackData.commands.length,
      `cli (${cliData.commands.length}) should not have more commands than fullstack (${fullstackData.commands.length})`
    );
    return { pass: 'cli preset does not have more commands than fullstack' };
  });

  // ── Preset names are unique ───────────────────────────────────────────
  tests.push(function test_preset_names_are_unique() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    const names = presets.map((p) => p.name);
    const uniqueNames = new Set(names);
    assertEqual(names.length, uniqueNames.size);
    return { pass: 'All preset file names are unique' };
  });

  // ── Preset JSON schema shape ──────────────────────────────────────────
  tests.push(function test_preset_schema_shape() {
    const presets = loadPresets();
    if (presets.length === 0) return { skip: 'No preset files found' };

    for (const preset of presets) {
      const data = JSON.parse(fs.readFileSync(preset.filePath, 'utf-8'));
      assert(Array.isArray(data.agents), 'agents should be array');
      assert(Array.isArray(data.commands), 'commands should be array');
      assert(typeof data.description === 'string', 'description should be string');
      assert(typeof data.preset_name === 'string', 'preset_name should be string');
    }
    return { pass: 'All presets follow expected JSON schema' };
  });

  // ── Presets.json files match the expected set ─────────────────────────
  tests.push(function test_expected_presets_exist() {
    const presets = loadPresets();
    const names = presets.map((p) => p.name).sort();

    assert(
      names.includes('fullstack'),
      'fullstack preset should exist'
    );
    assert(
      names.includes('backend'),
      'backend preset should exist'
    );
    assert(
      names.includes('cli'),
      'cli preset should exist'
    );
    return { pass: 'Expected presets exist: fullstack, backend, cli' };
  });

  return tests;
}

function findPresetData(presets, name) {
  const found = presets.find((p) => p.name === name);
  if (!found) return null;
  return JSON.parse(fs.readFileSync(found.filePath, 'utf-8'));
}

module.exports = { run };
