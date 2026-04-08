import fs from 'fs';
import path from 'path';
import prompts from 'prompts';
import { writeConfig, configExists, type ProjectConfig } from '../utils/config.js';
import { styles } from '../registry.js';
import { log } from '../utils/logger.js';

export async function init() {
  if (configExists()) {
    const { overwrite } = await prompts({
      type: 'confirm',
      name: 'overwrite',
      message: 'components.json already exists. Overwrite?',
      initial: false,
    });
    if (!overwrite) {
      log.info('Init cancelled.');
      return;
    }
  }

  const answers = await prompts([
    {
      type: 'select',
      name: 'framework',
      message: 'Which framework?',
      choices: [
        { title: 'React', value: 'react' },
        { title: 'Vue', value: 'vue' },
      ],
    },
    {
      type: 'confirm',
      name: 'typescript',
      message: 'Use TypeScript?',
      initial: true,
    },
    {
      type: 'text',
      name: 'componentsDir',
      message: 'Components directory?',
      initial: 'src/components/ui',
    },
    {
      type: 'text',
      name: 'stylesPath',
      message: 'Where to write component styles?',
      initial: 'src/styles/asd-ui.css',
    },
  ]);

  if (!answers.framework) {
    log.error('Init cancelled.');
    return;
  }

  const config: ProjectConfig = {
    framework: answers.framework,
    typescript: answers.typescript,
    componentsDir: answers.componentsDir,
    stylesPath: answers.stylesPath,
  };

  // Write config
  writeConfig(config);
  log.success('Created components.json');

  // Write styles
  const stylesDir = path.dirname(path.resolve(config.stylesPath));
  if (!fs.existsSync(stylesDir)) {
    fs.mkdirSync(stylesDir, { recursive: true });
  }
  fs.writeFileSync(path.resolve(config.stylesPath), styles);
  log.success(`Created ${config.stylesPath}`);

  // Create components dir
  const compDir = path.resolve(config.componentsDir);
  if (!fs.existsSync(compDir)) {
    fs.mkdirSync(compDir, { recursive: true });
  }
  log.success(`Created ${config.componentsDir}/`);

  console.log('');
  log.info(`Now add components: npx @zxc-tess/cli add button badge`);
  log.info(`Import the styles in your app: import '${config.stylesPath}';`);
}
