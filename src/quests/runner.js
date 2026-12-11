const Q = require('../quests');
const T = require('../questTiming');
const captcha = require('../captcha');
const log = require('../logger');
const { sleep, humanDelay } = require('../utils');

class QuestRunner {
  constructor(token, rpc, cfg) {
    this.token = token;
    this.rpc = rpc;
    this.cfg = cfg;
  }

  async run(quest) {
    const name = Q.questName(quest);

    if (Q.needsEnroll(quest)) {
      try { await Q.enrollQuest(this.token, quest.id); log.ok(`Kayıt: ${name}`); }
      catch (err) {
        if (this.cfg.captchaAttempt) {
          const sol = await captcha.handle(err, name);
          if (!sol) throw new Error('Captcha çözülemedi');
          await Q.enrollQuest(this.token, quest.id);
        } else throw err;
      }
    }

    const task = T.parseQuestTask(quest);
    const gameName = quest.config?.application?.name || this.cfg.gameOverride?.name || 'ZethOrbsFarmer';

    if (task.primary.isWatched && !task.primary.isPlayed) {
      await T.runWatchPaced(task, (pct) => log.debug(`${name}: %${pct}`));
    } else {
      await T.runPlayPaced(task, this.rpc, quest.id, gameName, (pct) => log.debug(`${name}: %${pct}`));
    }

    if (this.cfg.autoClaim) {
      await sleep(humanDelay(3000, 50));
      try { await Q.claimReward(this.token, quest.id); log.ok(`Ödül: ${name}`); }
      catch (err) {
        if (this.cfg.captchaAttempt) {
          const sol = await captcha.handle(err, name);
          if (!sol) throw new Error('Claim captcha çözülemedi');
          await Q.claimReward(this.token, quest.id);
          log.ok(`Ödül (manuel): ${name}`);
        } else throw err;
      }
    }
  }
}

module.exports = QuestRunner;
