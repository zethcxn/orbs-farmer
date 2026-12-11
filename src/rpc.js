const RPC = require('discord-rpc');
const log = require('./logger');
const { humanDelay } = require('./utils');

class FakeActivity {
  constructor(appId, gameName) {
    this.appId = appId || '0';
    this.gameName = gameName || 'ZethOrbsFarmer';
    this.client = null;
    this.timer = null;
    this.currentQuestId = null;
    this.connected = false;
  }

  async connect() {
    this.client = new RPC.Client({ transport: 'ipc' });
    this.client.on('ready', () => { this.connected = true; log.ok('RPC bağlandı.'); });
    this.client.on('disconnected', () => {
      this.connected = false;
      log.warn('RPC koptu, 5 sn sonra yeniden...');
      setTimeout(() => this.connect().catch(() => {}), 5000);
    });
    try { await this.client.login({ clientId: this.appId, scopes: ['rpc'] }); }
    catch (err) { log.error(`RPC login hatası: ${err.message}`); throw err; }
  }

  setActivity(questId, gameName) {
    if (!this.client || !this.connected) return;
    this.currentQuestId = questId;
    if (gameName) this.gameName = gameName;
    try {
      this.client.setActivity({
        details: this.gameName,
        state: 'Oynuyor',
        instance: false,
        timestamps: { start: Date.now() },
      });
    } catch (err) { log.debug(`Aktivite hatası: ${err.message}`); }
  }

  startHeartbeat(baseMs = 15000) {
    if (this.timer) clearTimeout(this.timer);
    const tick = async () => {
      if (this.currentQuestId) this.setActivity(this.currentQuestId, this.gameName);
      const next = humanDelay(baseMs, 35);
      this.timer = setTimeout(tick, next);
    };
    this.timer = setTimeout(tick, humanDelay(baseMs, 20));
  }

  stopHeartbeat() { if (this.timer) clearTimeout(this.timer); this.timer = null; }

  async destroy() {
    this.stopHeartbeat();
    if (this.client) { try { await this.client.destroy(); } catch {} this.client = null; }
    this.connected = false;
  }
}

module.exports = FakeActivity;
