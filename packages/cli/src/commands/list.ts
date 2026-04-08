import fs from 'fs';
import path from 'path';
import pc from 'picocolors';
import { configExists, readConfig, getFileExtension } from '../utils/config.js';
import { registry } from '../registry.js';

export async function list() {
  const hasConfig = configExists();
  const config = hasConfig ? readConfig() : null;

  console.log('');
  console.log(pc.bold('Available components:'));
  console.log('');

  for (const comp of registry) {
    let status = '';

    if (config) {
      const ext = getFileExtension(config, config.framework);
      const filePath = path.join(path.resolve(config.componentsDir), `${comp.name}${ext}`);
      status = fs.existsSync(filePath)
        ? pc.green(' [installed]')
        : pc.dim(' [not installed]');
    }

    console.log(`  ${pc.cyan(comp.name)}${status}`);
    console.log(`  ${pc.dim(comp.description)}`);
    console.log('');
  }

  if (!hasConfig) {
    console.log(pc.dim('  Run "npx @zxc-tess/cli init" to set up your project.'));
    console.log('');
  }
}
