const STATUS = { PENDING: 'pending', ACTIVE: 'active', PAUSED: 'paused', DONE: 'done', FAILED: 'failed' };

class QuestState {
  constructor() {
    this.map = new Map();
  }

  set(id, data) { this.map.set(id, { ...data, updatedAt: Date.now() }); }
  get(id) { return this.map.get(id); }
  has(id) { return this.map.has(id); }
  delete(id) { this.map.delete(id); }

  active() {
    return [...this.map.entries()]
      .filter(([, v]) => v.status === STATUS.ACTIVE)
      .map(([id, v]) => ({ id, ...v }));
  }

  all() { return [...this.map.entries()].map(([id, v]) => ({ id, ...v })); }

  countBy(status) {
    return this.all().filter((q) => q.status === status).length;
  }
}

module.exports = { QuestState, STATUS };
