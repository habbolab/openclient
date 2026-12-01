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
  constructor(e, t, r = null) {
    super();
    this.reset(e, t, r);
  }
  reset(e, t, r = null) {
    this._currentTime = 0;
    this.mTotalTime = Math.max(t, 1e-4);
    this.mCall = e;
    this.mArgs = r;
    this._repeatCount = 1;
    return this;
  }
  advanceTime(e) {
    let t = this._currentTime;
    this._currentTime += e;
    if (this._currentTime > this.mTotalTime) {
      this._currentTime = this.mTotalTime;
    }
    if (t < this.mTotalTime && this._currentTime >= this.mTotalTime)
      if (this._repeatCount === 0 || this._repeatCount > 1) {
        this.mCall?.apply(null, this.mArgs ?? []);
        if (this._repeatCount > 0) {
          this._repeatCount -= 1;
        }
        this._currentTime = 0;
        this.advanceTime(t + e - this.mTotalTime);
      } else {
        let r = this.mCall;
        let a = this.mArgs;
        this.dispatchEvent(new FlashEvent(Juggler.REMOVE_FROM_JUGGLER));
        r?.apply(null, a ?? []);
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
  set repeatCount(e) {
    this._repeatCount = e;
  }
  static fromPool(e, t, r = null) {
    let a = DelayedCall._pool.pop();
    return a ? a.reset(e, t, r) : new DelayedCall(e, t, r);
  }
  static toPool(e) {
    e.mCall = null;
    e.mArgs = null;
    DelayedCall._pool.push(e);
  }
};
