
#!/usr/bin/env node
const { execSync } = require('child_process');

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

for (const pkg of packages) {
  try {
    const version = execSync(`curl -s https://registry.npmjs.org/${pkg}/latest | jq -r .version`).toString().trim();
    console.log(`${pkg}: ${version}`);
  } catch (e) {
    console.log(`${pkg}: error`);
  }
}
