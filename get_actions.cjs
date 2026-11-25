
const https = require('https');

const actions = [
  'actions/checkout',
  'actions/setup-node',
  'actions/upload-pages-artifact',
  'actions/deploy-pages'
];

async function getLatestAction(action) {
  return new Promise((resolve, reject) => {
    https.get(`https://api.github.com/repos/${action}/releases/latest`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json.tag_name);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', (e) => reject(e));
  });
}

async function main() {
  for (const action of actions) {
    try {
      const version = await getLatestAction(action);
      console.log(`${action}: ${version}`);
    } catch (e) {
      console.log(`${action}: error`);
    }
  }
}

main();
