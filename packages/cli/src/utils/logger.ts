import pc from 'picocolors';

export const log = {
  success(msg: string) {
    console.log(`${pc.green('✓')} ${msg}`);
  },
  error(msg: string) {
    console.log(`${pc.red('✗')} ${msg}`);
  },
  warn(msg: string) {
    console.log(`${pc.yellow('!')} ${msg}`);
  },
  info(msg: string) {
    console.log(`${pc.cyan('→')} ${msg}`);
  },
  dim(msg: string) {
    console.log(pc.dim(msg));
  },
};
