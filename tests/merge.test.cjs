'use strict';

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const {
  createTempDir,
  removeDir,
  assertEqual,
  assert,
  writeFixture,
} = require('./setup.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

let _merge;
async function loadMerge() {
  if (_merge !== undefined) return _merge;
  try {
    _merge = await import(pathToFileURL(path.join(ROOT_DIR, 'src/utils/merge.js')));
  } catch {
    _merge = null;
  }
  return _merge;
}

function run() {
  const tests = [];

  // ── shouldOverwrite: file does not exist → true ───────────────────────
  tests.push(async function test_shouldOverwrite_non_existent_file() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'does-not-exist.json');
      const result = await merge.shouldOverwrite(filePath);
      assertEqual(result, true, 'should overwrite when file does not exist');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'shouldOverwrite returns true for non-existent file' };
  });

  // ── shouldOverwrite: file exists, force=true → true ───────────────────
  tests.push(async function test_shouldOverwrite_force_flag() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const tmp = createTempDir();
    try {
      const filePath = path.join(tmp, 'existing.json');
      writeFixture(filePath, '{}');
      // With force=true, should return true without prompting
      const result = await merge.shouldOverwrite(filePath, true);
      assertEqual(result, true, 'force=true should skip prompt and return true');
    } finally {
      removeDir(tmp);
    }
    return { pass: 'shouldOverwrite(file, true) returns true without prompting' };
  });

  // ── mergeConfig: deep merge ───────────────────────────────────────────
  tests.push(async function test_mergeConfig_deep_merge() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const existing = { a: 1, b: { c: 2, d: 3 } };
    const newConfig = { b: { c: 99 }, e: 4 };
    const result = merge.mergeConfig(existing, newConfig);

    assertEqual(result.a, 1);
    assertEqual(result.b.c, 99, 'nested values should be overwritten');
    assertEqual(result.b.d, 3, 'non-conflicting nested should be preserved');
    assertEqual(result.e, 4, 'new keys should be added');
    return { pass: 'mergeConfig deep merges objects' };
  });

  // ── mergeConfig: array concatenation without duplicates ───────────────
  tests.push(async function test_mergeConfig_arrays_concat_no_dups() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const existing = { items: ['a', 'b', 'c'] };
    const newConfig = { items: ['b', 'c', 'd'] };
    const result = merge.mergeConfig(existing, newConfig);

    assertEqual(Array.isArray(result.items), true);
    assertEqual(result.items.length, 4, 'should have a,b,c,d');
    assert(result.items.includes('a'), 'should include a');
    assert(result.items.includes('d'), 'should include d');
    return { pass: 'mergeConfig concatenates arrays without duplicates' };
  });

  // ── mergeConfig: empty new config → returns existing ──────────────────
  tests.push(async function test_mergeConfig_empty_new() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const existing = { a: 1, b: 2 };
    const result = merge.mergeConfig(existing, {});
    assertEqual(result.a, 1);
    assertEqual(result.b, 2);
    return { pass: 'mergeConfig with empty new returns existing' };
  });

  // ── mergeConfig: empty existing → returns new ─────────────────────────
  tests.push(async function test_mergeConfig_empty_existing() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const result = merge.mergeConfig({}, { a: 1 });
    assertEqual(result.a, 1);
    return { pass: 'mergeConfig with empty existing returns new' };
  });

  // ── mergeConfig: does not mutate inputs ───────────────────────────────
  tests.push(async function test_mergeConfig_does_not_mutate_inputs() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const existing = { a: { nested: 1 } };
    const newConfig = { a: { nested: 2 }, b: 3 };
    const result = merge.mergeConfig(existing, newConfig);
    assertEqual(result.a.nested, 2);
    assertEqual(existing.a.nested, 1, 'existing should not be mutated');
    // newConfig also should not be mutated
    assertEqual(newConfig.a.nested, 2);
    return { pass: 'mergeConfig does not mutate input objects' };
  });

  // ── mergeConfig: null values overwrite ────────────────────────────────
  tests.push(async function test_mergeConfig_null_values() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const existing = { a: 1, b: 'keep' };
    const newConfig = { a: null, c: 'add' };
    const result = merge.mergeConfig(existing, newConfig);
    assertEqual(result.a, null);
    assertEqual(result.b, 'keep');
    return { pass: 'mergeConfig handles null values correctly' };
  });

  // ── mergeConfig: scalar overwrites scalar ─────────────────────────────
  tests.push(async function test_mergeConfig_scalar_overwrites() {
    const merge = await loadMerge();
    if (!merge) return { skip: 'merge module not yet built' };

    const existing = { port: 3000, host: 'localhost' };
    const newConfig = { port: 8080 };
    const result = merge.mergeConfig(existing, newConfig);
    assertEqual(result.port, 8080, 'scalar should be overwritten');
    assertEqual(result.host, 'localhost', 'non-conflicting scalar preserved');
    return { pass: 'mergeConfig overwrites scalar values' };
  });

  return tests;
}

module.exports = { run };
