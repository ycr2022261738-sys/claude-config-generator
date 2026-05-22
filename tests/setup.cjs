'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * Create a temporary directory for test isolation.
 * @returns {string} Absolute path to the temp directory
 */
function createTempDir() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ccg-test-'));
  return tmpDir;
}

/**
 * Recursively remove a directory.
 * @param {string} dirPath
 */
function removeDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
}

/**
 * Assert that a file exists at the given path.
 * @param {string} filePath
 * @param {string} [message]
 */
function assertFileExists(filePath, message) {
  if (!fs.existsSync(filePath)) {
    throw new Error(message || `Expected file to exist: ${filePath}`);
  }
}

/**
 * Assert that a file does NOT exist.
 * @param {string} filePath
 * @param {string} [message]
 */
function assertFileNotExists(filePath, message) {
  if (fs.existsSync(filePath)) {
    throw new Error(message || `Expected file to NOT exist: ${filePath}`);
  }
}

/**
 * Assert that a file contains valid JSON and return the parsed object.
 * @param {string} filePath
 * @returns {object}
 */
function assertJsonValid(filePath) {
  assertFileExists(filePath);
  const content = fs.readFileSync(filePath, 'utf-8');
  try {
    return JSON.parse(content);
  } catch (err) {
    throw new Error(`File is not valid JSON: ${filePath}\n  ${err.message}`);
  }
}

/**
 * Assert that a string contains a substring.
 * @param {string} haystack
 * @param {string} needle
 * @param {string} [message]
 */
function assertContains(haystack, needle, message) {
  if (!haystack.includes(needle)) {
    throw new Error(
      message || `Expected string to contain "${needle}", but it was not found`
    );
  }
}

/**
 * Assert that a string does NOT contain a substring.
 * @param {string} haystack
 * @param {string} needle
 * @param {string} [message]
 */
function assertNotContains(haystack, needle, message) {
  if (haystack.includes(needle)) {
    throw new Error(
      message || `Expected string NOT to contain "${needle}", but it was found`
    );
  }
}

/**
 * Assert that two values are strictly equal.
 * @param {any} actual
 * @param {any} expected
 * @param {string} [message]
 */
function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(
      message || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
    );
  }
}

/**
 * Assert that a condition is truthy.
 * @param {any} condition
 * @param {string} [message]
 */
function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

/**
 * Assert that a function throws an error (optionally matching a message).
 * @param {Function} fn
 * @param {string|RegExp} [expectedMessage]
 */
function assertThrows(fn, expectedMessage) {
  let threw = false;
  try {
    fn();
  } catch (err) {
    threw = true;
    if (expectedMessage instanceof RegExp) {
      if (!expectedMessage.test(err.message)) {
        throw new Error(
          `Expected error message to match ${expectedMessage}, got "${err.message}"`
        );
      }
    } else if (typeof expectedMessage === 'string') {
      if (!err.message.includes(expectedMessage)) {
        throw new Error(
          `Expected error message to contain "${expectedMessage}", got "${err.message}"`
        );
      }
    }
  }
  if (!threw) {
    throw new Error('Expected function to throw but it did not');
  }
}

/**
 * Write a fixture file.
 * @param {string} filePath
 * @param {string} content
 */
function writeFixture(filePath, content) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, content, 'utf-8');
}

module.exports = {
  createTempDir,
  removeDir,
  assertFileExists,
  assertFileNotExists,
  assertJsonValid,
  assertContains,
  assertNotContains,
  assertEqual,
  assert,
  assertThrows,
  writeFixture,
};
