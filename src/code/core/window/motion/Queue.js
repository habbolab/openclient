var Queue = class extends Motion {
  static {
    __name(this, "Queue");
  }
  _currentMotion;
  _queue = [];
  constructor(...motions) {
    super(motions.length > 0 ? (motions[0]?.target ?? null) : null);
    for (let motion of motions) this._queue.push(motion);
    this._currentMotion = motions[0] ?? null;
    this._complete = this._currentMotion == null;
  }
  get running() {
    return this._running && (this._currentMotion ? this._currentMotion.running : false);
  }
  start() {
    super.start();
    this._currentMotion?.start();
  }
  update(progress) {
    super.update(progress);
    if (this._currentMotion?.running) {
      this._currentMotion.update(progress);
    }
  }
  stop() {
    super.stop();
    this._currentMotion?.stop();
  }
  tick(now) {
    if ((super.tick(now), !!this._currentMotion && (this._currentMotion.tick(now), this._currentMotion.complete))) {
      this._currentMotion.stop();
      let index = this._queue.indexOf(this._currentMotion);
      index < this._queue.length - 1
        ? ((this._currentMotion = this._queue[index + 1] ?? null),
          (this._target = this._currentMotion?.target ?? null),
          this._currentMotion?.start())
        : (this._complete = true);
    }
  }
};
