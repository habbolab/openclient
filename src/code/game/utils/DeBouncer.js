var DeBouncer = class {
  static {
    __name(this, "DeBouncer");
  }
  _lastCallbackTime = 0;
  _tolerateImmediateTimeout;
  _disposed = false;
  _timer;
  _callback;
  constructor(delay, tolerateImmediateTimeout, callback) {
    this._tolerateImmediateTimeout = tolerateImmediateTimeout;
    this._callback = callback;
    this._timer = new Timer(delay, 1);
    this._timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onDebounceTimerCompleteBound);
  }
  trigger(immediate = false) {
    if (!(this._timer == null || this._callback == null)) {
      if (immediate || this._lastCallbackTime < getTimer() - this._tolerateImmediateTimeout) {
        this._timer.reset();
        this.invokeCallback();
        return;
      }
      this._timer.reset();
      this._timer.start();
    }
  }
  dispose() {
    if (!this._disposed) {
      this._timer?.stop();
      this._timer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.invokeCallback);
      this._timer = null;
      this._callback = null;
      this._tolerateImmediateTimeout = 0;
      this._lastCallbackTime = 0;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  onDebounceTimerComplete = __name((event) => {
    this.invokeCallback();
  }, "onDebounceTimerComplete");
  invokeCallback = __name(() => {
    this._lastCallbackTime = getTimer();
    this._callback?.();
  }, "invokeCallback");
  onDebounceTimerCompleteBound = __name((...args) => {
    this.onDebounceTimerComplete(args[0]);
  }, "onDebounceTimerCompleteBound");
};
