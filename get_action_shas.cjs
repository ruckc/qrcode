
const https = require('https');

const actions = [
  'actions/checkout',
  'actions/setup-node',
  'arg://actions/upload-pages-artifact',
  'arg://actions/deploy-pages'
];

// Wait, I'll just use the tag names I already found.
const tags = {
  'actions/checkout': 'v7.0.1',
  'actions/setup-node': 'v7.1.0',
  'actions/upload-pages-artifact': 'v5.0.0',
  'actions/deploy-pages': 'v5.0.1'
};

async function getCommitSha(repo, tag) {
  return new Promise((resolve, reject) => {
    https.get(`https://api.github.com/repos/${repo}/git/ref/tags/${tag}`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          // The object contains 'object', which is the tag object.
          // We need the commit it points to.
          const commitSha = json.object.url;
          https.get(commitSha, (res2) => {
            let data2 = '';
            res2.on('data', (chunk) => data2 += chunk);
            res2.on('end', () => {
              const json2 = JSON.parse(data2);
              resolve(json2.sha);
            });
          }).on('error', reject);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  for (const [action, tag] of Object.entries(tags)) {
    try {
      const sha = await getCommitSha(action, tag);
      console.log(`${action}: ${sha} # ${tag}`);
    } catch (e) {
      console.log(`${action}: error`);
    }
  }
}

main();
