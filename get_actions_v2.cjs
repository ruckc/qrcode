
#!/usr/bin/env node
const { execSync } = require('child_process');

const actions = [
  'actions/checkout',
  'actions/setup-node',
  'actions/upload-pages-artifact',
  'actions/deploy-pages'
];

for (const action of actions) {
  try {
    const version = execSync(`curl -s https://api.github.com/repos/${action}/releases/latest | jq -r .tag_name`).toString().trim();
    console.log(`${action}: ${version}`);
  } catch (e) {
    console.log(`${action}: error`);
  }
}
