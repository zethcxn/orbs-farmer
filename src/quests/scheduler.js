const Q = require('../quests');
const T = require('../questTiming');
const log = require('../logger');

async function buildCandidates(token, cfg) {
  const quests = await Q.fetchQuests(token);
  log.debug(`${quests.length} quest çekildi.`);

  const filtered = cfg.questIds?.length
    ? quests.filter((q) => cfg.questIds.includes(q.id))
    : quests;

  return filtered
    .filter((q) => Q.isEligible(q))
    .map((q) => {
      const task = T.parseQuestTask(q);
      return {
        id: q.id,
        name: Q.questName(q),
        totalSec: task.totalSeconds || task.totalTarget || 900,
        raw: q,
      };
    });
}

module.exports = { buildCandidates };
