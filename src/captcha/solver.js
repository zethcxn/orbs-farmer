const ocr = require('./ocr');
const hcaptcha = require('./hcaptcha');
const recaptcha = require('./recaptcha');
const audio = require('./audio');
const log = require('../logger');

const REGISTRY = {
  hcaptcha: hcaptcha.solve,
  recaptcha: recaptcha.solve,
};

async function solve(info) {
  const { service, imageUrl, audioUrl, siteKey, rqdata, questName } = info;

  if (imageUrl) {
    log.info('OCR deneniyor...');
    const r = await ocr.solveImage(imageUrl);
    if (r?.text) return { type: 'ocr', value: r.text };
  }

  if (audioUrl) {
    const r = await audio.solve(audioUrl);
    if (r) return { type: 'audio', value: r };
  }

  const handler = REGISTRY[service];
  if (handler) {
    const token = await handler({ siteKey, rqdata, questName });
    if (token) return { type: service, value: token };
  }

  return null;
}

module.exports = { solve, REGISTRY };
