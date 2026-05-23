#!/usr/bin/env node

import { program } from 'commander';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { runInit } from '../src/cli/commands.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pkg = JSON.parse(
  readFileSync(join(__dirname, '..', 'package.json'), 'utf-8')
);

program
  .name('claude-config-generator')
  .description('Generate .claude/ configuration for Claude Code projects')
  .version(pkg.version);

program
  .command('init')
  .description('Initialize .claude/ configuration directory')
  .option('--preset <name>', 'Use a preset configuration (fullstack, backend, cli)', 'fullstack')
  .option('--lang <lang>', 'Language for generated content (zh, en)', 'en')
  .option('-y, --yes', 'Non-interactive mode with defaults')
  .option('-f, --force', 'Overwrite existing files without prompting')
  .option('--dry-run', 'Show what would be created without writing files')
  .action(runInit);

program.parse(process.argv);
