var DelayedCall = class DelayedCall extends EventDispatcher {
  static {
    __name(this, "DelayedCall");
  }
  static _pool = [];
  _currentTime = 0;
  mTotalTime = 0;
  mCall = null;
  mArgs = null;
  _repeatCount = 1;
  constructor(callback, t, r = null) {
    super();
    this.reset(callback, t, r);
  }
  reset(mCall, t, mArgs = null) {
    this._currentTime = 0;
    this.mTotalTime = Math.max(t, 1e-4);
    this.mCall = mCall;
    this.mArgs = mArgs;
    this._repeatCount = 1;
    return this;
  }
  advanceTime(e) {
    let currentTime = this._currentTime;
    this._currentTime += e;
    if (this._currentTime > this.mTotalTime) {
      this._currentTime = this.mTotalTime;
    }
    if (currentTime < this.mTotalTime && this._currentTime >= this.mTotalTime)
      if (this._repeatCount === 0 || this._repeatCount > 1) {
        this.mCall?.apply(null, this.mArgs ?? []);
        if (this._repeatCount > 0) {
          this._repeatCount -= 1;
        }
        this._currentTime = 0;
        this.advanceTime(currentTime + e - this.mTotalTime);
      } else {
        let mCall = this.mCall;
        let mArgs = this.mArgs;
        this.dispatchEvent(new FlashEvent(Juggler.REMOVE_FROM_JUGGLER));
        mCall?.apply(null, mArgs ?? []);
      }
  }
  complete() {
    let e = this.mTotalTime - this._currentTime;
    if (e > 0) {
      this.advanceTime(e);
    }
  }
  get isComplete() {
    return this._repeatCount === 1 && this._currentTime >= this.mTotalTime;
  }
  get totalTime() {
    return this.mTotalTime;
  }
  get currentTime() {
    return this._currentTime;
  }
  get repeatCount() {
    return this._repeatCount;
  }
  set repeatCount(repeatCount) {
    this._repeatCount = repeatCount;
  }
  static fromPool(callback, t, r = null) {
    let a = DelayedCall._pool.pop();
    return a ? a.reset(callback, t, r) : new DelayedCall(callback, t, r);
  }
  static toPool(delayedCall) {
    delayedCall.mCall = null;
    delayedCall.mArgs = null;
    DelayedCall._pool.push(delayedCall);
  }
};
