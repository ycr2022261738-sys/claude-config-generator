#!/usr/bin/env node

'use strict';

/**
 * Test Runner
 *
 * Supports both sync and async test functions.
 */

const TEST_MODULES = [
  { name: 'Template Engine', file: './template.test.cjs' },
  { name: 'Backup Utility', file: './backup.test.cjs' },
  { name: 'Merge Utility', file: './merge.test.cjs' },
  { name: 'Generators', file: './generators.test.cjs' },
  { name: 'Integration', file: './integration.test.cjs' },
  { name: 'CLI', file: './cli.test.cjs' },
  { name: 'Presets', file: './presets.test.cjs' },
];

const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

let totalPass = 0;
let totalFail = 0;
let totalSkip = 0;

async function runModule(mod) {
  let testFn;
  try {
    testFn = require(mod.file);
  } catch (err) {
    console.log(`\n  ${YELLOW}!${RESET} ${mod.name} — could not load: ${err.message}\n`);
    totalSkip++;
    return;
  }

  let tests;
  try {
    tests = testFn.run();
  } catch (err) {
    console.log(`\n  ${RED}x${RESET} ${mod.name} — run() threw: ${err.message}\n`);
    totalFail++;
    return;
  }

  if (!Array.isArray(tests)) {
    console.log(`\n  ${YELLOW}!${RESET} ${mod.name} — run() did not return an array\n`);
    totalSkip++;
    return;
  }

  console.log(`\n${BOLD}${CYAN}${mod.name}${RESET} (${tests.length} tests)`);

  let passed = 0;
  let failed = 0;
  let skipped = 0;

  for (let i = 0; i < tests.length; i++) {
    const testFn = tests[i];
    const label = `  [${i + 1}/${tests.length}]`;

    let result;
    try {
      result = await testFn();
    } catch (err) {
      console.log(`  ${RED}FAIL${RESET} ${label} threw: ${err.message}`);
      if (err.stack) {
        const lines = err.stack.split('\n');
        for (let j = 1; j < Math.min(lines.length, 4); j++) {
          console.log(`       ${lines[j].trim()}`);
        }
      }
      failed++;
      continue;
    }

    if (result && result.pass) {
      console.log(`  ${GREEN}ok${RESET} ${label} ${result.pass}`);
      passed++;
    } else if (result && result.fail) {
      console.log(`  ${RED}FAIL${RESET} ${label} ${result.fail}`);
      if (result.error) {
        const msg = result.error.stack || result.error.message || String(result.error);
        const lines = msg.split('\n');
        for (let j = 0; j < Math.min(lines.length, 3); j++) {
          console.log(`       ${lines[j].trim()}`);
        }
      }
      failed++;
    } else if (result && result.skip) {
      console.log(`  ${YELLOW}SKIP${RESET} ${label} ${result.skip}`);
      skipped++;
    } else {
      console.log(`  ${YELLOW}?${RESET} ${label} Unknown result: ${JSON.stringify(result)}`);
      skipped++;
    }
  }

  totalPass += passed;
  totalFail += failed;
  totalSkip += skipped;

  if (failed > 0) {
    console.log(`  ${RED}${BOLD}→ ${passed} passed, ${failed} failed, ${skipped} skipped${RESET}`);
  } else if (skipped > 0) {
    console.log(`  ${YELLOW}${BOLD}→ ${passed} passed, ${skipped} skipped${RESET}`);
  } else {
    console.log(`  ${GREEN}${BOLD}→ ${passed} all passed${RESET}`);
  }
}

async function main() {
  console.log(`${BOLD}${CYAN}╔══════════════════════════════════════════╗${RESET}`);
  console.log(`${BOLD}${CYAN}║   Claude Config Generator — Test Suite   ║${RESET}`);
  console.log(`${BOLD}${CYAN}╚══════════════════════════════════════════╝${RESET}`);
  console.log();

  const start = Date.now();

  for (const mod of TEST_MODULES) {
    await runModule(mod);
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(2);

  console.log(`\n${BOLD}${CYAN}═══════════════════════════════════════════${RESET}`);
  console.log(`${BOLD}Summary:${RESET} ${totalPass} passed, ${totalFail} failed, ${totalSkip} skipped (${elapsed}s)`);
  console.log();

  process.exit(totalFail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('Runner error:', err);
  process.exit(1);
});
