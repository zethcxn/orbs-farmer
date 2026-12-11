const { exec } = require('child_process');
const log = require('./logger');

function isTermux() {
  return !!process.env.TERMUX_VERSION || process.env.PREFIX?.includes('com.termux');
}

const esc = (s) => String(s).replace(/'/g, "'\\''");

function notify(title, content, { priority = 'high', vibrate = 500 } = {}) {
  if (!isTermux()) {
    log.debug(`[notify] ${title}: ${content}`);
    return false;
  }
  exec(
    `termux-notification --title '${esc(title)}' --content '${esc(content)}' ` +
    `--priority ${priority} --vibrate ${vibrate}`,
    (err) => { if (err) log.warn(`Bildirim hatası: ${err.message}`); }
  );
  return true;
}

function vibrate(ms = 800) {
  if (!isTermux()) return;
  exec(`termux-vibrate -d ${ms}`, () => {});
}

function toast(msg) {
  if (!isTermux()) return;
  exec(`termux-toast -g middle '${esc(msg)}'`, () => {});
}

module.exports = { isTermux, notify, vibrate, toast };
