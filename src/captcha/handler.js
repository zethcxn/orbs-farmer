const { detect } = require('./detector');
const solver = require('./solver');
const queue = require('./queue');
const { notify, isTermux } = require('../notifier');
const { ask } = require('../prompt');
const log = require('../logger');

async function handle(err, questName) {
  const info = detect(err);
  if (!info.isCaptcha) return null;

  log.warn(`Captcha: ${questName} (servis: ${info.service})`);

  const result = await queue.push(() => solver.solve({ ...info, questName }));

  if (result?.value) {
    log.ok(`Captcha çözüldü: ${result.type}`);
    return result;
  }

  const msg = `Quest: ${questName}\nCaptcha otomatik çözülemedi.\nManuel çözüm gerekli.`;
  if (isTermux()) notify('Captcha Çözülemedi', msg, { priority: 'max', vibrate: 2000 });
  log.error('Captcha çözülemedi, kullanıcı müdahalesi gerekli.');

  const manual = await ask('Manuel çözüm (boş = bu görevi atla):');
  return manual ? { type: 'manual', value: manual } : null;
}

module.exports = { handle };
