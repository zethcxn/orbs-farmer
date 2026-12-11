const log = require('./logger');
const { sleep, humanDelay } = require('./utils');

function parseQuestTask(q) {
  const cfg = q.config || {};
  const tasks = (cfg.task_config_v2 || cfg.task_config || {}).tasks || {};
  const entries = Object.entries(tasks).map(([k, t]) => ({
    kind: k,
    target: t.target || 0,
    seconds: t.target_seconds || t.seconds || 0,
    isWatched: /WATCH|VIDEO|STREAM/i.test(k),
    isPlayed: /PLAY|GAME/i.test(k),
  }));
  const primary = entries[0] || { kind: 'UNKNOWN', target: 0, seconds: 0 };
  return {
    entries,
    primary,
    totalSeconds: entries.reduce((s, e) => s + (e.seconds || 0), 0),
    totalTarget:  entries.reduce((s, e) => s + (e.target || 0), 0),
  };
}

async function runWatchPaced(task, onProgress) {
  const totalSec = task.primary.seconds || task.primary.target || 900;
  log.info(`İzleme pacing: ~${Math.round(totalSec / 60)} dk`);
  const tickMs = 30_000;
  const totalTicks = Math.max(1, Math.ceil((totalSec * 1000) / tickMs));
  for (let i = 1; i <= totalTicks; i++) {
    await sleep(humanDelay(tickMs, 25));
    const pct = Math.round((i / totalTicks) * 100);
    onProgress?.(pct, i, totalTicks);
    log.debug(`İzleme %${pct} (${i}/${totalTicks})`);
  }
}

async function runPlayPaced(task, rpc, questId, gameName, onProgress) {
  const totalSec = task.primary.seconds || task.primary.target || 900;
  log.info(`Oynama pacing: ~${Math.round(totalSec / 60)} dk`);
  const start = Date.now();
  const endAt = start + totalSec * 1000;
  while (Date.now() < endAt) {
    rpc.setActivity(questId, gameName);
    const elapsed = Math.floor((Date.now() - start) / 1000);
    const pct = Math.min(100, Math.round((elapsed / totalSec) * 100));
    onProgress?.(pct, elapsed, totalSec);
    await sleep(humanDelay(20_000, 30));
  }
}

module.exports = { parseQuestTask, runWatchPaced, runPlayPaced };
