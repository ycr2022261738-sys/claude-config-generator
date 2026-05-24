#!/usr/bin/env node

import { program } from 'commander';
import { readFileSync } from 'fs';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { runInit, showWelcome } from '../src/cli/commands.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pkg = JSON.parse(
  readFileSync(join(__dirname, '..', 'package.json'), 'utf-8')
);

// Maximize console window on Windows
function maximizeWindow() {
  if (process.platform !== 'win32') return;
  if (!process.stdin.isTTY) return;
  try {
    execSync(
      'powershell -NoProfile -Command "Add-Type -Name W -Namespace C -MemberDefinition \'[DllImport(\\"Kernel32.dll\\")]public static extern IntPtr GetConsoleWindow();[DllImport(\\"User32.dll\\")]public static extern bool ShowWindow(IntPtr hWnd,Int32 nCmdShow);\'; [C.W]::ShowWindow([C.W]::GetConsoleWindow(), 3)"',
      { stdio: 'ignore', timeout: 3000 }
    );
  } catch (_) {}
}

// Detect double-click: no meaningful CLI arguments provided
const args = process.argv.slice(1).filter(a =>
  !a.includes('snapshot') && !a.includes('cli.cjs') && !a.includes('cli.mjs')
);

if (args.length === 0 && process.stdin.isTTY) {
  maximizeWindow();
  showWelcome().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
  });
} else {
  program
    .name('claude-config-generator')
    .description('Generate .claude/ configuration for Claude Code projects')
    .version(pkg.version);

  program
    .command('init')
    .description('Initialize .claude/ configuration directory')
    .option('--preset <name>', 'Preset: fullstack, backend, cli, frontend, embedded, mobile, refactor, all, custom', 'fullstack')
    .option('--lang <lang>', 'Language: zh or en', 'en')
    .option('-y, --yes', 'Non-interactive mode with defaults')
    .option('-f, --force', 'Overwrite existing files without prompting')
    .option('--dry-run', 'Show what would be created without writing files')
    .action(runInit);

  program.parse(process.argv);
}
