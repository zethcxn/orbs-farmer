const detector = require('./detector');
const solver = require('./solver');
const handler = require('./handler');
const queue = require('./queue');
const ocr = require('./ocr');
const hcaptcha = require('./hcaptcha');
const recaptcha = require('./recaptcha');
const audio = require('./audio');

module.exports = {
  detect: detector.detect,
  handle: handler.handle,
  solve: solver.solve,
  queue,
  ocr,
  hcaptcha,
  recaptcha,
  audio,
};
