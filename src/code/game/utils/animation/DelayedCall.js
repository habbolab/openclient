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
  constructor(callback, delay, args = null) {
    super();
    this.reset(callback, delay, args);
  }
  reset(mCall, totalTime, mArgs = null) {
    this._currentTime = 0;
    this.mTotalTime = Math.max(totalTime, 1e-4);
    this.mCall = mCall;
    this.mArgs = mArgs;
    this._repeatCount = 1;
    return this;
  }
  advanceTime(deltaTime) {
    let currentTime = this._currentTime;
    this._currentTime += deltaTime;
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
        this.advanceTime(currentTime + deltaTime - this.mTotalTime);
      } else {
        let mCall = this.mCall;
        let mArgs = this.mArgs;
        this.dispatchEvent(new FlashEvent(Juggler.REMOVE_FROM_JUGGLER));
        mCall?.apply(null, mArgs ?? []);
      }
  }
  complete() {
    let remainingTime = this.mTotalTime - this._currentTime;
    if (remainingTime > 0) {
      this.advanceTime(remainingTime);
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
  static fromPool(callback, delay, args = null) {
    let pooledCall = DelayedCall._pool.pop();
    return pooledCall ? pooledCall.reset(callback, delay, args) : new DelayedCall(callback, delay, args);
  }
  static toPool(delayedCall) {
    delayedCall.mCall = null;
    delayedCall.mArgs = null;
    DelayedCall._pool.push(delayedCall);
  }
};
