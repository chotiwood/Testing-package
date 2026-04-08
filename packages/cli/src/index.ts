#!/usr/bin/env node
import { Command } from 'commander';
import { init } from './commands/init.js';
import { add } from './commands/add.js';
import { list } from './commands/list.js';
import { diff } from './commands/diff.js';

const program = new Command();

program
  .name('asd-ui')
  .description('Add ASD design system components to your project')
  .version('1.0.0');

program
  .command('init')
  .description('Initialize your project with ASD design system')
  .action(init);

program
  .command('add [components...]')
  .description('Add components to your project')
  .action(add);

program
  .command('list')
  .description('List all available components')
  .action(list);

program
  .command('diff [component]')
  .description('Show diff between local and registry version')
  .action(diff);

program.parse();
