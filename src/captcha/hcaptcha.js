const { ask } = require('../prompt');
const { notify, vibrate, isTermux } = require('../notifier');
const log = require('../logger');

async function solve({ siteKey, rqdata, questName }) {
  log.warn('hCaptcha tespit edildi, manuel çözüm gerekli.');
  const msg = `Quest: ${questName}\nSiteKey: ${siteKey}\nRQData: ${rqdata || 'yok'}\nTarayıcıdan çöz, sonra kodu gir.`;

  if (isTermux()) {
    notify('hCaptcha Gerekli', msg, { priority: 'max', vibrate: 2000 });
    vibrate(2000);
  }

  const token = await ask('hCaptcha token (boş = atla):');
  return token || null;
}

module.exports = { solve, name: 'hcaptcha' };
