const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'packages', 'design-tokens', 'dist');
const flutterAssetsDir = path.join(
  __dirname,
  '..',
  'packages',
  'ui-flutter',
  'lib',
  'assets'
);

if (!fs.existsSync(distDir)) {
  console.error('Error: dist/ directory not found. Run "yarn build:tokens" first.');
  process.exit(1);
}

if (!fs.existsSync(flutterAssetsDir)) {
  fs.mkdirSync(flutterAssetsDir, { recursive: true });
}

const files = fs.readdirSync(distDir).filter((f) => f.endsWith('.json'));

for (const file of files) {
  const src = path.join(distDir, file);
  const dest = path.join(flutterAssetsDir, file);
  fs.copyFileSync(src, dest);
  console.log(`  Copied ${file} -> ui-flutter/lib/assets/${file}`);
}

console.log(`Flutter assets updated (${files.length} files).`);
