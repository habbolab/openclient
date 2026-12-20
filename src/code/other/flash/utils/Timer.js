var Timer = class extends EventDispatcher {
  constructor(delay, repeatCount = 0) {
    super();
    this.delay = delay;
    this.repeatCount = repeatCount;
  }
  static {
    __name(this, "Timer");
  }
  _intervalHandle = null;
  currentCount = 0;
  get running() {
    return this._intervalHandle != null;
  }
  start() {
    if (!this.running) {
      this._intervalHandle = setInterval(() => {
        this.currentCount += 1;
        this.dispatchEvent(new TimerEvent(TimerEvent.TIMER));
        if (this.repeatCount > 0 && this.currentCount >= this.repeatCount) {
          this.stop();
          this.dispatchEvent(new TimerEvent(TimerEvent.TIMER_COMPLETE));
        }
      }, this.delay);
    }
  }
  stop() {
    if (!(!this.running || this._intervalHandle == null)) {
      clearInterval(this._intervalHandle);
      this._intervalHandle = null;
    }
  }
  reset() {
    this.stop();
    this.currentCount = 0;
  }
};
