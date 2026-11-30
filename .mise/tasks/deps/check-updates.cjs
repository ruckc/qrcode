#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');

function getLatest(pkg) {
  try {
    return execSync(`npm view ${pkg} version`, { encoding: 'utf8' }).trim();
  } catch (e) {
    return null;
  }
}

function getLatestSha(pkg) {
  try {
    // This is a bit tricky for actions. We want the SHA of the latest tag.
    // We can try to get the latest tag and then find its commit SHA.
    // But for simplicity, let's try to get the latest version and then its commit.
    const version = execSync(`npm view ${pkg}@latest version`, { encoding: 'utf8' }).trim();
    const sha = execSync(`npm view ${pkg}@${version} dist.tarball`, { encoding: 'utf8' }).trim();
    // This doesn't give the git SHA.
    // Let's try to use the github api if possible, but we don't have easy access to it without auth.
    // However, we can use the fact that many actions are tagged.
    // For now, let's just report what we can.
    return version;
  } catch (e) {
    return null;
  }
}

const pkgJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const devDeps = pkgJson.devDependencies || {};
const deps = pkgJson.dependencies || {};

const allDeps = { ...deps, ...devDeps };

console.log('--- NPM Packages ---');
for (const [pkg, currentRange] of Object.entries(allDeps)) {
  const latest = getLatest(pkg);
  if (latest) {
    console.log(`${pkg}: ${currentRange} -> ${latest}`);
  } else {
    console.log(`${pkg}: error fetching latest`);
  }
}

console.log('\n--- GitHub Actions ---');
const actionsFile = '.github/workflows/deploy.yml';
if (fs.existsSync(actionsFile)) {
  const content = fs.readFileSync(actionsFile, 'utf8');
  const actionMatches = content.match(/uses: ([^@\n]+)@([^@\n\s]+)/g);
  if (actionMatches) {
    actionMatches.forEach(match => {
      const parts = match.replace('uses: ', '').split('@');
      const pkg = parts[0];
      const currentRef = parts[1];
      
      // For actions, we want to find the latest tag/version and its SHA.
      // Since we can't easily get the SHA without more tools, 
      // we will at least report the latest version.
      const latest = getLatest(pkg);
      if (latest) {
        console.log(`${pkg}: ${currentRef} -> ${latest}`);
      } else {
        console.log(`${pkg}: ${currentRef} (could not find latest via npm view)`);
      }
    });
  }
}
