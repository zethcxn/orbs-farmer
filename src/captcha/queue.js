class CaptchaQueue {
  constructor() {
    this.items = [];
    this.processing = false;
  }

  push(task) {
    return new Promise((resolve, reject) => {
      this.items.push({ task, resolve, reject });
      this._drain();
    });
  }

  async _drain() {
    if (this.processing || this.items.length === 0) return;
    this.processing = true;
    while (this.items.length) {
      const { task, resolve, reject } = this.items.shift();
      try { resolve(await task()); }
      catch (err) { reject(err); }
    }
    this.processing = false;
  }

  size() { return this.items.length; }
}

module.exports = new CaptchaQueue();
