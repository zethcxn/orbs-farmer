const log = require('./logger');

class Health {
  constructor({ notify } = {}) {
    this.notify = notify || (() => {});
    this.metrics = { polls: 0, pollErrors: 0, rpcDisconnects: 0, captchaHits: 0, questsDone: 0 };
    this.startedAt = Date.now();
  }

  inc(key, by = 1) {
    if (this.metrics[key] === undefined) return;
    this.metrics[key] += by;
    this._check();
  }

  _check() {
    const m = this.metrics;
    if (m.pollErrors === 10) {
      this.notify('Sağlık Uyarısı', 'Poll 10 kez üst üste hata verdi.');
      log.warn('Health: pollErrors=10');
    }
    if (m.rpcDisconnects === 5) {
      this.notify('RPC Uyarısı', '5 kez bağlantı koptu.');
      log.warn('Health: rpcDisconnects=5');
    }
  }

  snapshot() {
    return {
      uptimeSec: Math.floor((Date.now() - this.startedAt) / 1000),
      ...this.metrics,
    };
  }
}

module.exports = Health;
