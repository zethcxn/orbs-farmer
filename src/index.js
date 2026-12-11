const chalk = require('chalk');
const log = require('./logger');
const config = require('./config');
const banner = require('./banner');
const { ask, confirm } = require('./prompt');
const FakeActivity = require('./rpc');
const Q = require('./quests');
const scheduler = require('./quests/scheduler');
const QuestManager = require('./quests/QuestManager');
const QuestRunner = require('./quests/runner');
const Health = require('./health');
const { notify, isTermux } = require('./notifier');
const { sleep, humanDelay } = require('./utils');

class ZethOrbsFarmer {
  constructor(cfg) {
    this.cfg = cfg;
    this.token = cfg.token;
    this.rpc = new FakeActivity(cfg.gameOverride?.applicationId, cfg.gameOverride?.name);
    this.runner = new QuestRunner(this.token, this.rpc, cfg);
    this.manager = new QuestManager(this.runner);
    this.health = new Health({ notify });
    this.stopping = false;
  }

  async resolveToken() {
    if (this.token && this.token.length >= 20) return log.info('Token config\'den yüklendi.');
    console.log(chalk.yellow('Token bulunamadı.'));
    this.token = await ask('Discord Token:', { hidden: true });
    if (!this.token || this.token.length < 20) throw new Error('Geçersiz token.');
    if (this.cfg.saveToken && await confirm('config.json\'a kaydedilsin mi?', true)) {
      this.cfg.token = this.token; config.save(this.cfg); log.ok('Token kaydedildi.');
    }
    this.runner.token = this.token;
  }

  async init() {
    banner();
    log.setLevel(this.cfg.logLevel || 'info');
    await this.resolveToken();
    try { await Q.fetchQuests(this.token); log.ok('Token doğrulandı.'); }
    catch (err) {
      if (err.response?.status === 401) throw new Error('Geçersiz token (401).');
      log.warn(`Doğrulanamadı: ${err.message}`);
    }
    await this.rpc.connect();
    this.rpc.startHeartbeat(this.cfg.rpcUpdateMs);
    if (isTermux()) log.info('Termux ortamı algılandı, bildirimler aktif.');
  }

  async poll() {
    this.health.inc('polls');
    const candidates = await scheduler.buildCandidates(this.token, this.cfg);
    const activeId = this.manager.activeQuest()?.id;
    const fresh = candidates.filter((c) => c.id !== activeId);
    await this.manager.enqueue(fresh);
  }

  async run() {
    await this.init();
    log.ok('Çalışıyor. Ctrl+C ile durdur.');
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
    process.on('unhandledRejection', (e) => log.error(`Yakalanmayan: ${e?.message || e}`));

    while (!this.stopping) {
      try { await this.poll(); }
      catch (err) { this.health.inc('pollErrors'); log.error(`Poll: ${err.message}`); }
      await sleep(humanDelay(this.cfg.pollIntervalMs, 40));
    }
  }

  async shutdown() {
    if (this.stopping) return;
    this.stopping = true;
    log.warn('Kapatılıyor...');
    log.info(`Sağlık: ${JSON.stringify(this.health.snapshot())}`);
    await this.rpc.destroy();
    process.exit(0);
  }
}

(async () => {
  try { await new ZethOrbsFarmer(config.load()).run(); }
  catch (err) { console.error(chalk.red.bold('[BAŞLATMA HATASI] ') + err.message); process.exit(1); }
})();
