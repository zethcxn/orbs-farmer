const fs = require('fs');
const path = require('path');
const CONFIG_PATH = path.join(__dirname, '..', 'config.json');
const DEFAULTS = {
  token: '', pollIntervalMs: 8000, rpcUpdateMs: 15000, autoClaim: true,
  logLevel: 'info', questIds: [], saveToken: true, humanMode: true,
  captchaAttempt: true, termuxNotify: true,
  gameOverride: { enabled: false, name: 'ZethOrbsFarmer', applicationId: '0' },
};
function load() {
  let raw = {};
  if (fs.existsSync(CONFIG_PATH)) {
    try { raw = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')); } catch {}
  }
  return { ...DEFAULTS, ...raw };
}
function save(cfg) {
  const tmp = CONFIG_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2));
  fs.renameSync(tmp, CONFIG_PATH);
}
module.exports = { load, save, CONFIG_PATH };
