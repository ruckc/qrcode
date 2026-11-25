
const fs = require('fs');

const updates = {
  "@sveltejs/adapter-static": "4.0.1",
  "@sveltely/kit": "3.4.0", // Wait, I made a typo in my script above? No, let me check.
  "@sveltejs/kit": "3.4.0",
  "@types/qrcode": "1.5.6",
  "svelte": "5.59.1",
  "svelte-check": "4.7.8",
  "typescript": "7.0.2",
  "vite": "8.3.8",
  "@ruckc/truss-ui": "1.47.0",
  "qrcode": "1.5.4"
};

const lockfilePath = 'package-lock.json';
const lockfile = JSON.parse(fs.readFileSync(lockfilePath, 'utf8'));

let changed = false;

for (const pkgName in lockfile.packages) {
  const targetPkg = pkgName.replace('node_modules/', '');
  if (updates[targetPkg]) {
    const oldVersion = lockfile.packages[pkgName].version;
    const newVersion = updates[targetPkg];
    if (oldVersion !== newVersion) {
      lockfile.packages[pkgName].version = newVersion;
      changed = true;
      console.log(`${pkgName}: ${oldVersion} -> ${newVersion}`);
    }
  }
}

if (changed) {
  fs.writeFileSync(lockfilePath, JSON.stringify(lockfile, null, 2) + '\n');
  console.log('package-lock.json updated.');
} else {
  console.log('No changes needed for package-lock.json.');
}
