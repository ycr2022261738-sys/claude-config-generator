'use strict';

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const {
  createTempDir,
  removeDir,
  assertFileExists,
  assertJsonValid,
  assertContains,
  assertEqual,
  assert,
} = require('./setup.cjs');

const TEMPLATES_DIR = path.resolve(__dirname, '..', 'templates');
const ROOT_DIR = path.resolve(__dirname, '..');

let _agentGen;
async function loadAgentGen() {
  if (_agentGen !== undefined) return _agentGen;
  try {
    _agentGen = await import(pathToFileURL(path.join(ROOT_DIR, 'src/generators/agent-generator.js')));
  } catch {
    _agentGen = null;
  }
  return _agentGen;
}

let _cmdGen;
async function loadCmdGen() {
  if (_cmdGen !== undefined) return _cmdGen;
  try {
    _cmdGen = await import(pathToFileURL(path.join(ROOT_DIR, 'src/generators/command-generator.js')));
  } catch {
    _cmdGen = null;
  }
  return _cmdGen;
}

let _settingsGen;
async function loadSettingsGen() {
  if (_settingsGen !== undefined) return _settingsGen;
  try {
    _settingsGen = await import(pathToFileURL(path.join(ROOT_DIR, 'src/generators/settings-generator.js')));
  } catch {
    _settingsGen = null;
  }
  return _settingsGen;
}

let _claudeMdGen;
async function loadClaudeMdGen() {
  if (_claudeMdGen !== undefined) return _claudeMdGen;
  try {
    _claudeMdGen = await import(pathToFileURL(path.join(ROOT_DIR, 'src/generators/claude-md-generator.js')));
  } catch {
    _claudeMdGen = null;
  }
  return _claudeMdGen;
}

const TEST_VARS = {
  projectName: 'test-project',
  PROJECT_NAME: 'test-project',
  projectDescription: 'A test project',
  PROJECT_DESCRIPTION: 'A test project',
  language: 'JavaScript',
  TECH_STACK: 'Node.js',
  PROJECT_STRUCTURE: 'src/',
  CONVENTION_1: 'Use semicolons',
  CONVENTION_2: '2-space indent',
  CONVENTION_3: 'JSDoc',
  CONVENTION_4: 'async/await',
  CONVENTION_5: 'tests',
  BUILD_COMMAND: 'npm run build',
  TEST_COMMAND: 'npm test',
  LINT_COMMAND: 'npm run lint',
  RUN_COMMAND: 'npm start',
  NODE_VERSION: '18',
  PACKAGE_MANAGER: 'npm',
  DEV_PORT: '3000',
  NODE_ENV: 'development',
  LOG_LEVEL: 'debug',
  APP_PORT: '3000',
  API_BASE_URL: 'http://localhost:3000/api',
  DATABASE_URL: '',
  REDIS_URL: '',
  JWT_SECRET: 'dev-secret',
  PRE_COMMIT_HOOK: 'npm run lint && npm test',
  POST_DEPLOY_HOOK: 'curl -f http://localhost:3000/health',
  DEFAULT_MODEL: 'claude-sonnet-4-6',
  DEPLOY_COMMAND: 'npm run deploy',
  ROLLBACK_COMMAND: 'git revert HEAD',
  DEPLOY_ENVIRONMENT: 'staging',
  DEPLOY_VERSION: 'latest',
};

function run() {
  const tests = [];

  // ── Agent Generator ────────────────────────────────────────────────────
  tests.push(async function test_agent_generator_creates_files() {
    const gen = await loadAgentGen();
    if (!gen) return { skip: 'agent-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const files = await gen.generateAgents(
        ['code-reviewer', 'debugger'],
        TEST_VARS,
        TEMPLATES_DIR,
        tmp
      );
      assert(Array.isArray(files), 'should return array');
      for (const f of files) {
        assertFileExists(f, `agent file should exist: ${f}`);
      }
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateAgents creates agent files' };
  });

  tests.push(async function test_agent_generator_content_non_empty() {
    const gen = await loadAgentGen();
    if (!gen) return { skip: 'agent-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const files = await gen.generateAgents(
        ['code-reviewer'],
        TEST_VARS,
        TEMPLATES_DIR,
        tmp
      );
      for (const f of files) {
        const content = fs.readFileSync(f, 'utf-8');
        assert(content.length > 0, 'agent file should be non-empty');
      }
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateAgents creates non-empty agent files' };
  });

  tests.push(async function test_agent_generator_handles_empty_array() {
    const gen = await loadAgentGen();
    if (!gen) return { skip: 'agent-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const files = await gen.generateAgents([], TEST_VARS, TEMPLATES_DIR, tmp);
      assert(Array.isArray(files), 'should return array');
      assertEqual(files.length, 0);
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateAgents with empty array returns []' };
  });

  tests.push(async function test_agent_generator_unknown_agent_skips() {
    const gen = await loadAgentGen();
    if (!gen) return { skip: 'agent-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const files = await gen.generateAgents(
        ['nonexistent-agent'],
        TEST_VARS,
        TEMPLATES_DIR,
        tmp
      );
      assertEqual(files.length, 0, 'unknown agent should be skipped');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateAgents skips unknown agent names gracefully' };
  });

  // ── Command Generator ──────────────────────────────────────────────────
  tests.push(async function test_command_generator_creates_files() {
    const gen = await loadCmdGen();
    if (!gen) return { skip: 'command-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const files = await gen.generateCommands(
        ['review', 'test'],
        TEST_VARS,
        TEMPLATES_DIR,
        tmp
      );
      assert(Array.isArray(files), 'should return array');
      for (const f of files) {
        assertFileExists(f, `command file should exist: ${f}`);
      }
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateCommands creates command files' };
  });

  tests.push(async function test_command_generator_content_non_empty() {
    const gen = await loadCmdGen();
    if (!gen) return { skip: 'command-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const files = await gen.generateCommands(
        ['deploy'],
        TEST_VARS,
        TEMPLATES_DIR,
        tmp
      );
      for (const f of files) {
        const content = fs.readFileSync(f, 'utf-8');
        assert(content.length > 0, 'command file should be non-empty');
      }
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateCommands creates non-empty command files' };
  });

  tests.push(async function test_command_generator_empty_array() {
    const gen = await loadCmdGen();
    if (!gen) return { skip: 'command-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const files = await gen.generateCommands([], TEST_VARS, TEMPLATES_DIR, tmp);
      assertEqual(files.length, 0);
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateCommands with empty array returns []' };
  });

  tests.push(async function test_command_generator_unknown_command_skips() {
    const gen = await loadCmdGen();
    if (!gen) return { skip: 'command-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const files = await gen.generateCommands(
        ['nonexistent-cmd'],
        TEST_VARS,
        TEMPLATES_DIR,
        tmp
      );
      assertEqual(files.length, 0, 'unknown command should be skipped');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateCommands skips unknown command names gracefully' };
  });

  // ── Settings Generator ─────────────────────────────────────────────────
  tests.push(async function test_settings_generator_creates_file() {
    const gen = await loadSettingsGen();
    if (!gen) return { skip: 'settings-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = await gen.generateSettings(TEST_VARS, TEMPLATES_DIR, tmp);
      assertFileExists(filePath);
      assertJsonValid(filePath);
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateSettings creates valid JSON settings file' };
  });

  tests.push(async function test_settings_generator_in_subdir() {
    const gen = await loadSettingsGen();
    if (!gen) return { skip: 'settings-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = await gen.generateSettings(
        { ...TEST_VARS, projectName: 'sub-test', PROJECT_NAME: 'sub-test' },
        TEMPLATES_DIR,
        tmp
      );
      assert(filePath.includes('.claude') && filePath.includes('settings.local.json'), 'should be in .claude/');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateSettings writes to .claude/settings.local.json' };
  });

  // ── Claude MD Generator ────────────────────────────────────────────────
  tests.push(async function test_claude_md_generator_creates_file() {
    const gen = await loadClaudeMdGen();
    if (!gen) return { skip: 'claude-md-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = await gen.generateClaudeMd(TEST_VARS, TEMPLATES_DIR, tmp);
      assertFileExists(filePath);
      const content = fs.readFileSync(filePath, 'utf-8');
      assert(content.length > 0, 'CLAUDE.md should be non-empty');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateClaudeMd creates CLAUDE.md file' };
  });

  tests.push(async function test_claude_md_includes_agent_teams_section() {
    const gen = await loadClaudeMdGen();
    if (!gen) return { skip: 'claude-md-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = await gen.generateClaudeMd(
        { ...TEST_VARS, agents: ['code-reviewer'] },
        TEMPLATES_DIR,
        tmp
      );
      const content = fs.readFileSync(filePath, 'utf-8');
      assertContains(content, 'Agent Teams', 'CLAUDE.md should mention Agent Teams');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateClaudeMd includes Agent Teams section' };
  });

  tests.push(async function test_claude_md_throws_on_missing_template_vars() {
    const gen = await loadClaudeMdGen();
    if (!gen) return { skip: 'claude-md-generator module not yet built' };

    const tmp = createTempDir();
    try {
      let threw = false;
      try {
        await gen.generateClaudeMd(
          { projectName: 'mini' },
          TEMPLATES_DIR,
          tmp
        );
      } catch (e) {
        threw = true;
        assert(e.message.includes('Unresolved'), 'should mention unresolved variables');
      }
      assert(threw, 'should throw when template variables are missing');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateClaudeMd throws on missing template variables' };
  });

  tests.push(async function test_claude_md_template_based_when_template_exists() {
    const gen = await loadClaudeMdGen();
    if (!gen) return { skip: 'claude-md-generator module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = await gen.generateClaudeMd(TEST_VARS, TEMPLATES_DIR, tmp);
      const content = fs.readFileSync(filePath, 'utf-8');
      // The template includes the Agent Teams Usage Guide section
      assertContains(content, 'Agent Teams Usage Guide', 'should include template content section');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateClaudeMd uses the CLAUDE.md.template when it exists' };
  });

  tests.push(async function test_claude_md_with_no_templates_dir() {
    const gen = await loadClaudeMdGen();
    if (!gen) return { skip: 'claude-md-generator module not yet built' };

    const tmp = createTempDir();
    const fakeTemplatesDir = path.join(tmp, 'nonexistent-templates');
    try {
      const filePath = await gen.generateClaudeMd(
        { projectName: 'fallback-test' },
        fakeTemplatesDir,
        tmp
      );
      assertFileExists(filePath);
      const content = fs.readFileSync(filePath, 'utf-8');
      assertContains(content, 'fallback-test');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'generateClaudeMd falls back to default content when template is missing' };
  });

  return tests;
}

module.exports = { run };
