
const https = require('https');

const packages = [
  "@sveltejs/adapter-static",
  "@sveltejs/kit",
  "@types/qrcode",
  "svelte",
  "svelte-check",
  "typescript",
  "vite",
  "@ruckc/truss-ui",
  "qrcode"
];

function getMajor(version) {
  return version.split('.')[0];
}

async function getVersion(pkg) {
  return new Promise((resolve, reject) => {
    https.get(`https://registry.npmjs.org/${pkg}/latest`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json.version);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', (e) => reject(e));
  });
}

async function main() {
  const fs = require('fs');
  const pkgJsonPath = 'package.json';
  const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
  
  const allDeps = {
    ...pkgJson.dependencies,
    ...pkgJson.devDependencies
  };

  const updates = [];
  const majors_skipped = [];

  for (const pkg of packages) {
    if (allDeps[pkg]) {
      const currentVersion = allDeps[pkg].replace('^', '').replace('~', '');
      try {
        const latestVersion = await getVersion(pkg);
        if (currentVersion !== latestVersion) {
          if (getMajor(currentVersion) !== getMajor(latestVersion)) {
            majors_skipped.push(`${pkg}: ${currentVersion} -> ${latestVersion}`);
          } else {
            updates.push({
              pkg,
          oldVersion: currentVersion,
          newVersion: latestVersion,
          type: 'minor/patch'
            });
          }
        }
      } catch (e) {
        // error
      }
    }
  }

  console.log('UPDATES:');
  updates.forEach(u => console.log(`${u.pkg}: ${u.oldVersion} -> ${u.newVersion}`));
  console.log('MAJORS_SKIPPED:');
  majors_skipped.forEach(m => console.log(m));
}

main();
