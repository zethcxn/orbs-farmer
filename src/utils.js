const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
function jitter(baseMs, variancePct = 20) {
  const delta = Math.floor(baseMs * (variancePct / 100));
  return baseMs + randomBetween(-delta, delta);
}
function humanDelay(baseMs, spreadPct = 35) {
  const spread = baseMs * (spreadPct / 100);
  const u = Math.random() + Math.random() + Math.random();
  const norm = (u - 1.5) / 1.5;
  return Math.max(500, Math.floor(baseMs + norm * spread));
}
async function retry(fn, attempts = 3, delayMs = 2000) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try { return await fn(); }
    catch (err) { lastErr = err; if (i < attempts) await sleep(delayMs * i); }
  }
  throw lastErr;
}
module.exports = { sleep, randomBetween, jitter, humanDelay, retry };
