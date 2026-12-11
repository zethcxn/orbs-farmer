const chalk = require('chalk');
const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
let current = 1;
const setLevel = (l) => { if (LEVELS[l] !== undefined) current = l; };
const ts = () => chalk.gray(new Date().toLocaleTimeString('tr-TR'));
function log(level, color, tag, msg) {
  if (LEVELS[level] < current) return;
  console.log(`${ts()} ${chalk[color].bold(`[${tag}]`)} ${msg}`);
}
module.exports = {
  setLevel,
  debug: (m) => log('debug', 'gray', 'DBG', m),
  info:  (m) => log('info',  'cyan', 'BIL', m),
  ok:    (m) => log('info',  'green', 'OK ', m),
  warn:  (m) => log('warn',  'yellow', 'UYARI', m),
  error: (m) => log('error', 'red', 'HATA', m),
};
