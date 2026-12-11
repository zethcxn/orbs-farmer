const log = require('../logger');

async function solve(audioUrl) {
  if (!audioUrl) return null;
  log.warn('Sesli captcha tespit edildi. Otomatik STT devre dışı.');
  return null;
}

module.exports = { solve };
