const readline = require('readline');
const chalk = require('chalk');

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (!hidden) {
      rl.question(chalk.cyan('? ') + question + ' ', (a) => { rl.close(); resolve(a.trim()); });
      return;
    }
    process.stdout.write(chalk.cyan('? ') + question + ' ');
    const original = rl._writeToOutput.bind(rl);
    rl._writeToOutput = function (ch) {
      if (ch !== '\r\n' && ch !== '\n') rl.output.write('*');
      else original(ch);
    };
    rl.question('', (a) => { process.stdout.write('\n'); rl.close(); resolve(a.trim()); });
  });
}

function confirm(question, defaultYes = true) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(chalk.cyan('? ') + question + ` (${defaultYes ? 'E/h' : 'e/H'}) `, (a) => {
      rl.close();
      const s = a.trim().toLowerCase();
      if (!s) return resolve(defaultYes);
      resolve(s === 'e' || s === 'y' || s === 'evet' || s === 'yes');
    });
  });
}
module.exports = { ask, confirm };
