var Queue = class extends Motion {
  static {
    __name(this, "Queue");
  }
  _currentMotion;
  _queue = [];
  constructor(...e) {
    super(e.length > 0 ? (e[0]?.target ?? null) : null);
    for (let t of e) this._queue.push(t);
    this._currentMotion = e[0] ?? null;
    this._complete = this._currentMotion == null;
  }
  get running() {
    return this._running && (this._currentMotion ? this._currentMotion.running : false);
  }
  start() {
    super.start();
    this._currentMotion?.start();
  }
  update(e) {
    super.update(e);
    if (this._currentMotion?.running) {
      this._currentMotion.update(e);
    }
  }
  stop() {
    super.stop();
    this._currentMotion?.stop();
  }
  tick(e) {
    if ((super.tick(e), !!this._currentMotion && (this._currentMotion.tick(e), this._currentMotion.complete))) {
      this._currentMotion.stop();
      let index = this._queue.indexOf(this._currentMotion);
      index < this._queue.length - 1
        ? ((this._currentMotion = this._queue[index + 1] ?? null),
          (this._target = this._currentMotion?.target ?? null),
          this._currentMotion?.start())
        : (this._complete = !0);
    }
  }
};
