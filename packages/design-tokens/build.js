import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key] &&
      typeof target[key] === 'object' &&
      !Array.isArray(target[key])
    ) {
      result[key] = deepMerge(target[key], source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

const baseTokens = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'base.json'), 'utf-8')
);

const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

fs.writeFileSync(
  path.join(distDir, 'base.json'),
  JSON.stringify(baseTokens, null, 2)
);
console.log('  -> dist/base.json');

const tenantsDir = path.join(__dirname, 'tenants');
if (fs.existsSync(tenantsDir)) {
  const tenantFiles = fs
    .readdirSync(tenantsDir)
    .filter((f) => f.endsWith('.json'));

  for (const file of tenantFiles) {
    const tenantOverrides = JSON.parse(
      fs.readFileSync(path.join(tenantsDir, file), 'utf-8')
    );
    const merged = deepMerge(baseTokens, tenantOverrides);
    const outPath = path.join(distDir, file);
    fs.writeFileSync(outPath, JSON.stringify(merged, null, 2));
    console.log(`  -> dist/${file}`);
  }
}

console.log('Design tokens build complete.');
