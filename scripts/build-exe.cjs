// Build script: creates standalone .exe from claude-config-generator
// Usage: node scripts/build-exe.cjs [win|mac|linux|all]
const { execSync } = require('child_process');
const { existsSync, mkdirSync, copySync, removeSync } = require('fs-extra');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const platform = process.argv[2] || 'win';

const TARGETS = {
  win: 'node18-win-x64',
  mac: 'node18-macos-x64',
  linux: 'node18-linux-x64',
};

const EXE_NAMES = {
  win: 'claude-config-generator.exe',
  mac: 'claude-config-generator',
  linux: 'claude-config-generator',
};

function build(target) {
  const nodeTarget = TARGETS[target];
  if (!nodeTarget) {
    console.error(`Unknown platform: ${target}. Use: win, mac, linux, all`);
    process.exit(1);
  }

  console.log(`Building for ${target} (${nodeTarget})...`);

  if (!existsSync(DIST)) mkdirSync(DIST);

  try {
    execSync(
      `npx pkg . --targets ${nodeTarget} --output ${path.join(DIST, EXE_NAMES[target])}`,
      { cwd: ROOT, stdio: 'inherit' }
    );
    console.log(`Built: ${path.join(DIST, EXE_NAMES[target])}`);
  } catch (err) {
    console.error(`Build failed for ${target}:`, err.message);
    // Fallback: try with --no-bytecode for fewer issues
    console.log('Retrying with --no-bytecode...');
    try {
      execSync(
        `npx pkg . --targets ${nodeTarget} --output ${path.join(DIST, EXE_NAMES[target])} --no-bytecode --public`,
        { cwd: ROOT, stdio: 'inherit' }
      );
      console.log(`Built (fallback): ${path.join(DIST, EXE_NAMES[target])}`);
    } catch (err2) {
      console.error(`Fallback also failed: ${err2.message}`);
      console.log('\n--- Manual build instructions ---');
      console.log('1. npm install');
      console.log('2. npx pkg . --targets node18-win-x64 --output dist/claude-config-generator.exe');
      process.exit(1);
    }
  }
}

if (platform === 'all') {
  for (const t of Object.keys(TARGETS)) build(t);
} else {
  build(platform);
}

console.log('\nDone. Output in dist/');
