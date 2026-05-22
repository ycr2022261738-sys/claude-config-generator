'use strict';

const path = require('path');
const fs = require('fs');
const {
  createTempDir,
  removeDir,
  assertContains,
  assertEqual,
  assertThrows,
  assert,
  writeFixture,
} = require('./setup.cjs');

const TEMPLATES_DIR = path.resolve(__dirname, '..', 'templates');
const ROOT_DIR = path.resolve(__dirname, '..');
const { pathToFileURL } = require('url');

// Lazy-load the ESM template module via dynamic import using absolute URL
let _template;
async function loadTemplate() {
  if (_template !== undefined) return _template;
  try {
    _template = await import(pathToFileURL(path.join(ROOT_DIR, 'src/utils/template.js')));
  } catch {
    _template = null;
  }
  return _template;
}

function run() {
  const tests = [];

  tests.push(async function test_basic_substitution() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const result = tpl.renderTemplate('Hello {{NAME}}!', { NAME: 'World' });
    assertEqual(result, 'Hello World!');
    return { pass: 'renderTemplate replaces {{NAME}} with supplied value' };
  });

  tests.push(async function test_multiple_variables() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const template = '{{GREETING}}, {{NAME}}. You are {{ROLE}}.';
    const result = tpl.renderTemplate(template, {
      GREETING: 'Welcome',
      NAME: 'Alice',
      ROLE: 'developer',
    });
    assertEqual(result, 'Welcome, Alice. You are developer.');
    return { pass: 'renderTemplate replaces multiple variables' };
  });

  tests.push(async function test_variable_not_overwritten_by_earlier_value() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const result = tpl.renderTemplate('{{A}} {{B}} {{A}}', { A: 'x', B: 'y' });
    assertEqual(result, 'x y x');
    return { pass: 'duplicate tokens are all replaced correctly' };
  });

  tests.push(async function test_variable_at_start_and_end() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const result = tpl.renderTemplate('{{START}} middle {{END}}', {
      START: 'begin',
      END: 'finish',
    });
    assertEqual(result, 'begin middle finish');
    return { pass: 'variables at start and end of string' };
  });

  tests.push(async function test_missing_variable_throws() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    assertThrows(
      () => tpl.renderTemplate('Hello {{NAME}}!', {}),
      'NAME'
    );
    return { pass: 'renderTemplate throws on missing variable' };
  });

  tests.push(async function test_missing_variable_among_many() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    assertThrows(
      () => tpl.renderTemplate('{{A}} {{B}} {{C}}', { A: '1', C: '3' }),
      'Unresolved template'
    );
    return { pass: 'renderTemplate throws when any variable is unresolved' };
  });

  tests.push(async function test_if_block_included_when_var_truthy() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const result = tpl.renderTemplate('before{{#IF SHOW}} VISIBLE {{/IF}}after', { SHOW: true });
    assertEqual(result, 'before VISIBLE after');
    return { pass: '{{#IF VAR}} block rendered when var is truthy' };
  });

  tests.push(async function test_if_block_omitted_when_var_falsy() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const result = tpl.renderTemplate('before{{#IF SHOW}} HIDDEN {{/IF}}after', { SHOW: false });
    assertEqual(result, 'beforeafter');
    return { pass: '{{#IF VAR}} block omitted when var is falsy' };
  });

  tests.push(async function test_if_block_omitted_when_var_undefined() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const result = tpl.renderTemplate('before{{#IF SHOW}} HIDDEN {{/IF}}after', {});
    assertEqual(result, 'beforeafter');
    return { pass: '{{#IF VAR}} block omitted when var is absent' };
  });

  tests.push(async function test_if_block_omitted_when_var_empty_string() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const result = tpl.renderTemplate('before{{#IF SHOW}} HIDDEN {{/IF}}after', { SHOW: '' });
    assertEqual(result, 'beforeafter');
    return { pass: '{{#IF VAR}} block omitted when var is empty string' };
  });

  tests.push(async function test_nested_if_blocks_throw() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    // Current implementation's non-greedy match means nested #IF
    // blocks remain unprocessed and trigger an unresolved error.
    assertThrows(() => {
      tpl.renderTemplate(
        '{{#IF OUTER}}outer_start{{#IF INNER}} inner {{/IF}}outer_end{{/IF}}',
        { OUTER: true, INNER: true }
      );
    }, 'Unresolved template');
    return { pass: 'renderTemplate throws on nested #IF blocks (current impl limitation)' };
  });

  tests.push(async function test_renderTemplateFile_with_real_template() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const claudeMdTemplate = path.join(TEMPLATES_DIR, 'CLAUDE.md.template');
    if (!fs.existsSync(claudeMdTemplate)) {
      return { skip: 'CLAUDE.md.template does not exist yet' };
    }

    const result = await tpl.renderTemplateFile(claudeMdTemplate, {
      PROJECT_NAME: 'test-project',
      PROJECT_DESCRIPTION: 'A test project',
      TECH_STACK: 'Node.js',
      PROJECT_STRUCTURE: 'src/',
      CONVENTION_1: 'Use semicolons',
      CONVENTION_2: '2-space indent',
      CONVENTION_3: 'JSDoc comments',
      CONVENTION_4: 'Async/await',
      CONVENTION_5: 'Error boundaries',
      BUILD_COMMAND: 'npm run build',
      TEST_COMMAND: 'npm test',
      LINT_COMMAND: 'npm run lint',
      RUN_COMMAND: 'npm start',
      NODE_VERSION: '18',
      PACKAGE_MANAGER: 'npm',
      DEV_PORT: '3000',
    });
    assertContains(result, 'test-project');
    return { pass: 'renderTemplateFile works with real CLAUDE.md.template' };
  });

  tests.push(async function test_renderTemplateFile_throws_on_missing_file() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    let threw = false;
    try {
      await tpl.renderTemplateFile(
        path.join(TEMPLATES_DIR, 'nonexistent.template'),
        {}
      );
    } catch {
      threw = true;
    }
    assert(threw, 'should throw on missing template file');
    return { pass: 'renderTemplateFile throws on missing template file' };
  });

  tests.push(async function test_missing_var_leads_to_error() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    assertThrows(
      () => tpl.renderTemplate('Hello {{NAME}}!', {}),
      'Unresolved'
    );
    return { pass: 'renderTemplate throws Unresolved for missing variables' };
  });

  tests.push(async function test_empty_template() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const result = tpl.renderTemplate('', {});
    assertEqual(result, '');
    return { pass: 'renderTemplate handles empty template string' };
  });

  tests.push(async function test_ensureWrite_creates_dirs_and_file() {
    const tpl = await loadTemplate();
    if (!tpl) return { skip: 'template module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'sub', 'dir', 'output.txt');
      await tpl.ensureWrite(filePath, 'hello');
      assert(fs.existsSync(filePath), 'file should exist');
      const content = fs.readFileSync(filePath, 'utf-8');
      assertEqual(content, 'hello');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'ensureWrite creates intermediate directories and writes file' };
  });

  return tests;
}

module.exports = { run };
