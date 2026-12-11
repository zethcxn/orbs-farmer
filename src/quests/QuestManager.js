const log = require('../logger');
const { QuestState, STATUS } = require('./state');
const { sleep, humanDelay } = require('../utils');

class QuestManager {
  constructor(runner) {
    this.runner = runner;
    this.state = new QuestState();
    this.lock = false;
    this.current = null;
  }

  async enqueue(candidates) {
    if (!candidates.length) return;

    const ranked = candidates
      .map((q) => ({ id: q.id, name: q.name, totalSec: q.totalSec || 0, raw: q.raw }))
      .sort((a, b) => b.totalSec - a.totalSec);

    const winner = ranked[0];
    const losers = ranked.slice(1);

    if (losers.length > 0) {
      log.warn(`Çoklu quest tespit edildi (${ranked.length}). En kısa süreli ${losers.length} tanesi durduruluyor.`);
      for (const l of losers) {
        log.info(`  ⏸  Durduruldu: ${l.name} (~${Math.round(l.totalSec / 60)} dk)`);
        this.state.set(l.id, { status: STATUS.PAUSED, name: l.name, totalSec: l.totalSec });
      }
    }

    if (this.lock && this.current && winner.totalSec <= this.current.totalSec) {
      log.info(`Kilit aktif (${this.current.name}). Yeni quest çalıştırılmıyor: ${winner.name}`);
      this.state.set(winner.id, { status: STATUS.PAUSED, name: winner.name, totalSec: winner.totalSec });
      return;
    }

    await this.execute(winner);
  }

  async execute(q) {
    if (this.lock) { log.warn(`Kilit zaten aktif, ${q.name} erteleniyor.`); return; }
    this.lock = true;
    this.current = q;

    this.state.set(q.id, { status: STATUS.ACTIVE, name: q.name, totalSec: q.totalSec, startedAt: Date.now() });
    log.ok(`▶  Başladı: ${q.name} (~${Math.round(q.totalSec / 60)} dk)`);

    try {
      await this.runner.run(q.raw);
      this.state.set(q.id, { status: STATUS.DONE, name: q.name, totalSec: q.totalSec, finishedAt: Date.now() });
      log.ok(`✔  Bitti: ${q.name}`);
    } catch (err) {
      this.state.set(q.id, { status: STATUS.FAILED, name: q.name, totalSec: q.totalSec, error: err.message });
      log.error(`✖  Hata (${q.name}): ${err.message}`);
    } finally {
      this.lock = false;
      this.current = null;
      await sleep(humanDelay(4000, 60));
    }
  }

  isLocked() { return this.lock; }
  activeQuest() { return this.current; }
  snapshot() {
    return {
      lock: this.lock,
      current: this.current,
      active: this.state.active(),
      counts: {
        active: this.state.countBy(STATUS.ACTIVE),
        paused: this.state.countBy(STATUS.PAUSED),
        done: this.state.countBy(STATUS.DONE),
        failed: this.state.countBy(STATUS.FAILED),
      },
    };
  }
}

module.exports = QuestManager;
