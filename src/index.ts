#!/usr/bin/env node
/**
 * skylily-run v1.0.0
 * Quick script runner - runs scripts from package.json or sky.tasks.json
 */

import { existsSync, readFileSync } from 'fs';
import { spawnSync } from 'child_process';
import { join } from 'path';

const c = { reset: '\x1b[0m', bright: '\x1b[1m', dim: '\x1b[2m', red: '\x1b[31m', green: '\x1b[32m', cyan: '\x1b[36m', magenta: '\x1b[35m' };

function getScripts(dir: string): Record<string, string> {
  const scripts: Record<string, string> = {};
  
  // package.json scripts
  const pkgPath = join(dir, 'package.json');
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
    Object.assign(scripts, pkg.scripts || {});
  }
  
  // sky.tasks.json
  const taskPath = join(dir, 'sky.tasks.json');
  if (existsSync(taskPath)) {
    const tasks = JSON.parse(readFileSync(taskPath, 'utf8'));
    for (const [k, v] of Object.entries(tasks.tasks || {})) {
      scripts[`sky:${k}`] = typeof v === 'string' ? v : (v as any).cmd;
    }
  }
  
  return scripts;
}

function list(scripts: Record<string, string>): void {
  console.log(`\n${c.bright}${c.magenta}▶ Scripts${c.reset}\n`);
  const entries = Object.entries(scripts);
  if (entries.length === 0) {
    console.log(`  ${c.dim}No scripts found${c.reset}\n`);
    return;
  }
  for (const [name, cmd] of entries) {
    console.log(`  ${c.cyan}${name.padEnd(15)}${c.reset} ${c.dim}${cmd.slice(0, 50)}${c.reset}`);
  }
  console.log('');
}

function run(name: string, scripts: Record<string, string>): void {
  const cmd = scripts[name];
  if (!cmd) {
    console.log(`${c.red}Script not found: ${name}${c.reset}`);
    process.exit(1);
  }
  
  console.log(`\n${c.cyan}▶${c.reset} ${name}: ${c.dim}${cmd}${c.reset}\n`);
  const result = spawnSync('sh', ['-c', cmd], { stdio: 'inherit' });
  process.exit(result.status || 0);
}

const args = process.argv.slice(2);
if (args.includes('--version') || args.includes('-V')) { console.log('sky-run v1.0.0'); process.exit(0); }
if (args.includes('--help') || args.includes('-h')) {
  console.log(`\n${c.magenta}▶ sky-run${c.reset}\n\nUsage:\n  sky-run              List scripts\n  sky-run <name>       Run script\n\nReads from package.json and sky.tasks.json\n`);
  process.exit(0);
}

const scripts = getScripts(process.cwd());
if (args.length === 0) list(scripts);
else run(args[0], scripts);
