const chalk = require('chalk');
module.exports = function banner() {
  const art = [
    "  ______          __  __  ____        __     ",
    " /_  __/__  ___  / / / / / __ \\____  / /_ ___",
    "  / / / _ \\/ _ \\/ /_/ / / /_/ / __ \\/ __/ __/",
    " / / /  __/  __/ __  / / ____/ /_/ / /_ \\__ \\",
    "/_/  \\___/\\___/_/ /_/ /_/    \\____/\\__/____/",
    "                                            ",
    "        Orbs Farmer                ",
  ];
  console.log(chalk.cyanBright(art.join('\n')));
  console.log(chalk.gray('  Gerçek süreli Discord Quest otomasyonu\n'));
};
