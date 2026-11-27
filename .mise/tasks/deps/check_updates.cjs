#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

const allDeps = {
  ...pkg.dependencies,
  ...pkg.devDependencies
};

const results = [];

for (const [name, range] of Object.entries(allDeps)) {
  try {
    const latest = execSync(`npm view ${name} version`, { encoding: 'utf8' }).trim();
    results.push({ name, range, latest });
  } catch (e) {
    results.push({ name, range, latest: 'error' });
  }
}

console.log(JSON.stringify(results, null, 2));
