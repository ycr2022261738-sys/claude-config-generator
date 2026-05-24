'use strict';

const path = require('path');
const { pathToFileURL } = require('url');
const {
  createTempDir,
  removeDir,
  assertFileExists,
  assertJsonValid,
  assert,
} = require('./setup.cjs');

const TEMPLATES_DIR = path.resolve(__dirname, '..', 'templates');
const ROOT_DIR = path.resolve(__dirname, '..');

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

  return tests;
}

module.exports = { run };
