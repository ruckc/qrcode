import https from 'https';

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
  for (const pkg of packages) {
    try {
      const version = await getVersion(pkg);
      console.log(`${pkg}: ${version}`);
    } catch (e) {
      console.log(`${pkg}: error`);
    }
  }
}

main();
