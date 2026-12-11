const axios = require('axios');
const { retry } = require('./utils');
const captcha = require('./captcha');
const log = require('./logger');

const API = 'https://discord.com/api/v9';
const headers = (token) => ({
  Authorization: token,
  'Content-Type': 'application/json',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ZethOrbsFarmer/3.0',
});

async function fetchQuests(token) {
  return retry(async () => {
    const { data } = await axios.get(`${API}/quests/@me`, { headers: headers(token) });
    return Array.isArray(data) ? data : (data.quests || []);
  });
}

async function enrollQuest(token, questId) {
  try {
    const { data } = await axios.post(`${API}/quests/@me/${questId}/enroll`, {}, { headers: headers(token) });
    return data;
  } catch (err) {
    if (captcha.detect(err).isCaptcha) {
      const sol = await captcha.handle(err, `enroll:${questId}`);
      if (!sol) throw new Error('Captcha çözülemedi - atlandı');
      const { data } = await axios.post(`${API}/quests/@me/${questId}/enroll`, {}, { headers: headers(token) });
      return data;
    }
    throw err;
  }
}

async function claimReward(token, questId) {
  try {
    const { data } = await axios.post(`${API}/quests/@me/${questId}/claim`, {}, { headers: headers(token) });
    return data;
  } catch (err) {
    if (captcha.detect(err).isCaptcha) {
      const sol = await captcha.handle(err, `claim:${questId}`);
      if (!sol) throw new Error('Captcha çözülemedi - ödül alınamadı');
      const { data } = await axios.post(`${API}/quests/@me/${questId}/claim`, {}, { headers: headers(token) });
      return data;
    }
    throw err;
  }
}

function questName(q) {
  return q?.config?.messages?.quest_name
    || q?.config?.application?.name
    || q?.id || 'Bilinmeyen Quest';
}

function taskTotals(q) {
  const cfg = q.config || {};
  const tasks = (cfg.task_config_v2 || cfg.task_config || {}).tasks || {};
  const required = Object.values(tasks).reduce((s, t) => s + (t.target || 0), 0);
  const current  = Object.values(q.user_status?.progress || {}).reduce((s, v) => s + (Number(v) || 0), 0);
  return { required, current };
}

function isEligible(q) {
  const cfg = q.config || {};
  const now = Date.now();
  const start = cfg.starts_at ? new Date(cfg.starts_at).getTime() : 0;
  const end   = cfg.expires_at ? new Date(cfg.expires_at).getTime() : Infinity;
  if (now < start || now > end) return false;
  if (q.user_status?.completed_at || q.user_status?.claimed_at) return false;
  const { required, current } = taskTotals(q);
  return required === 0 || current < required;
}

const needsEnroll = (q) => !q.user_status?.enrolled_at;

module.exports = {
  fetchQuests, enrollQuest, claimReward,
  isEligible, needsEnroll, questName, taskTotals,
};
