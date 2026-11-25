
const fs = require('fs');

const updates = {
  "@sveltejs/adapter-static": "4.0.1",
  "@sveltejs/kit": "3.4.0",
  "@types/qrcode": "1.5.6",
  "svelte": "5.59.1",
  "svelte-check": "4.7.8",
  "typescript": "7.0.2",
  "vite": "8.3.8",
  "@ruckc/truss-ui": "1.47.0",
  "qrcode": "1.5.4"
};

const pkgJsonPath = 'package.json';
const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));

let changed = false;

function updateDeps(deps) {
  if (!deps) return;
  for (const pkg in updates) {
    if (deps[pkg]) {
      const oldVersion = deps[pkg];
      const newVersion = `^${updates[pkg]}`;
      if (oldVersion !== newVersion) {
        deps[pkg] = newVersion;
        changed = true;
        console.log(`${pkg}: ${oldVersion} -> ${newVersion}`);
      }
    }
  }
}

updateDeps(pkgJson.devDependencies);
updateDeps(pkgJson.dependencies);

if (changed) {
  fs.writeFileSync(pkgJsonPath, JSON.stringify(pkgJson, null, 2) + '\n');
  console.log('package.json updated.');
} else {
  console.log('No changes needed for package.json.');
}
