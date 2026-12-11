const axios = require('axios');
const Tesseract = require('tesseract.js');
const log = require('../logger');

async function fetchImage(url) {
  const { data } = await axios.get(url, { responseType: 'arraybuffer' });
  return Buffer.from(data);
}

async function solveImage(url, { whitelist = true } = {}) {
  try {
    const buf = await fetchImage(url);
    const opts = whitelist
      ? { tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789' }
      : {};
    const { data: { text, confidence } } = await Tesseract.recognize(buf, 'eng', opts);
    const cleaned = (text || '').replace(/\s+/g, '').trim();
    log.debug(`OCR: "${cleaned}" (güven: %${Math.round(confidence)})`);
    if (confidence < 40 || cleaned.length < 3) return null;
    return { text: cleaned, confidence };
  } catch (err) {
    log.debug(`OCR hatası: ${err.message}`);
    return null;
  }
}

module.exports = { solveImage, fetchImage };
