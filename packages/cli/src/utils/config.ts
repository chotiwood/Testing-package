import fs from 'fs';
import path from 'path';

export interface ProjectConfig {
  framework: 'react' | 'vue';
  typescript: boolean;
  componentsDir: string;
  stylesPath: string;
}

const CONFIG_FILE = 'components.json';

export function configExists(): boolean {
  return fs.existsSync(path.resolve(CONFIG_FILE));
}

export function readConfig(): ProjectConfig {
  const raw = fs.readFileSync(path.resolve(CONFIG_FILE), 'utf-8');
  return JSON.parse(raw) as ProjectConfig;
}

export function writeConfig(config: ProjectConfig): void {
  fs.writeFileSync(
    path.resolve(CONFIG_FILE),
    JSON.stringify(config, null, 2) + '\n',
  );
}

export function getComponentsDir(): string {
  const config = readConfig();
  return path.resolve(config.componentsDir);
}

export function getFileExtension(config: ProjectConfig, framework: 'react' | 'vue'): string {
  if (framework === 'vue') return '.vue';
  return config.typescript ? '.tsx' : '.jsx';
}
