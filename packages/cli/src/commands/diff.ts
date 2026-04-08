import fs from 'fs';
import path from 'path';
import { createTwoFilesPatch } from 'diff';
import pc from 'picocolors';
import { readConfig, configExists, getFileExtension } from '../utils/config.js';
import { getComponent, getAllNames } from '../registry.js';
import { log } from '../utils/logger.js';

export async function diff(component?: string) {
  if (!configExists()) {
    log.error('No components.json found. Run "npx @zxc-tess/cli init" first.');
    process.exit(1);
  }

  if (!component) {
    log.error('Specify a component: npx @zxc-tess/cli diff button');
    process.exit(1);
  }

  const allNames = getAllNames();
  if (!allNames.includes(component)) {
    log.error(`Unknown component: "${component}". Available: ${allNames.join(', ')}`);
    process.exit(1);
  }

  const config = readConfig();
  const comp = getComponent(component)!;
  const ext = getFileExtension(config, config.framework);
  const fileName = `${component}${ext}`;
  const filePath = path.join(path.resolve(config.componentsDir), fileName);

  if (!fs.existsSync(filePath)) {
    log.error(`${fileName} is not installed. Run "npx @zxc-tess/cli add ${component}" first.`);
    process.exit(1);
  }

  const localContent = fs.readFileSync(filePath, 'utf-8');
  const registryContent = config.framework === 'react' ? comp.react : comp.vue;

  if (localContent === registryContent) {
    log.success(`${fileName} is up to date. No changes.`);
    return;
  }

  const patch = createTwoFilesPatch(
    `${fileName} (local)`,
    `${fileName} (registry)`,
    localContent,
    registryContent,
  );

  console.log('');
  for (const line of patch.split('\n')) {
    if (line.startsWith('+') && !line.startsWith('+++')) {
      console.log(pc.green(line));
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      console.log(pc.red(line));
    } else if (line.startsWith('@@')) {
      console.log(pc.cyan(line));
    } else {
      console.log(line);
    }
  }
}
