var Wait = class extends Motion {
  static {
    __name(this, "Wait");
  }
  _startTimeMs = 0;
  _waitTimeMs;
  constructor(waitTimeMs) {
    super(null);
    this._waitTimeMs = waitTimeMs;
  }
  get running() {
    return this._running;
  }
  start() {
    super.start();
    this._complete = false;
    this._startTimeMs = getTimer();
  }
  tick(now) {
    this._complete = now - this._startTimeMs >= this._waitTimeMs;
    if (this._complete) {
      this.stop();
    }
    super.tick(now);
  }
};
