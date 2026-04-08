import fs from 'fs';
import path from 'path';
import prompts from 'prompts';
import { readConfig, configExists, getFileExtension } from '../utils/config.js';
import { registry, getComponent, getAllNames } from '../registry.js';
import { log } from '../utils/logger.js';

export async function add(components: string[]) {
  if (!configExists()) {
    log.error('No components.json found. Run "npx @zxc-tess/cli init" first.');
    process.exit(1);
  }

  const config = readConfig();

  // If no components specified, show interactive picker
  if (!components || components.length === 0) {
    const { selected } = await prompts({
      type: 'multiselect',
      name: 'selected',
      message: 'Which components do you want to add?',
      choices: registry.map((c) => ({
        title: `${c.name} — ${c.description}`,
        value: c.name,
      })),
      hint: 'Space to select, Enter to confirm',
    });

    if (!selected || selected.length === 0) {
      log.info('No components selected.');
      return;
    }
    components = selected;
  }

  // Validate component names
  const allNames = getAllNames();
  for (const name of components) {
    if (!allNames.includes(name)) {
      log.error(`Unknown component: "${name}". Available: ${allNames.join(', ')}`);
      process.exit(1);
    }
  }

  // Resolve dependencies
  const toInstall = new Set<string>();
  for (const name of components) {
    toInstall.add(name);
    const comp = getComponent(name)!;
    for (const dep of comp.dependencies) {
      toInstall.add(dep);
    }
  }

  const componentsDir = path.resolve(config.componentsDir);
  if (!fs.existsSync(componentsDir)) {
    fs.mkdirSync(componentsDir, { recursive: true });
  }

  for (const name of toInstall) {
    const comp = getComponent(name)!;
    const ext = getFileExtension(config, config.framework);
    const fileName = `${name}${ext}`;
    const filePath = path.join(componentsDir, fileName);

    const content = config.framework === 'react' ? comp.react : comp.vue;

    // Check if file exists
    if (fs.existsSync(filePath)) {
      const { overwrite } = await prompts({
        type: 'confirm',
        name: 'overwrite',
        message: `${fileName} already exists. Overwrite?`,
        initial: false,
      });
      if (!overwrite) {
        log.warn(`Skipped ${fileName}`);
        continue;
      }
    }

    fs.writeFileSync(filePath, content);
    log.success(`Created ${config.componentsDir}/${fileName}`);
  }
}
