const { ask } = require('../prompt');
const { notify, vibrate, isTermux } = require('../notifier');
const log = require('../logger');

async function solve({ siteKey, questName, version = 'v2' }) {
  log.warn(`reCAPTCHA ${version} tespit edildi, manuel token gerekli.`);
  const msg = `Quest: ${questName}\nSiteKey: ${siteKey}\nManuel token alıp gir.`;

  if (isTermux()) {
    notify('reCAPTCHA Gerekli', msg, { priority: 'max', vibrate: 2000 });
    vibrate(2000);
  }

  const token = await ask('reCAPTCHA token (boş = atla):');
  return token || null;
}

module.exports = { solve, name: 'recaptcha' };
