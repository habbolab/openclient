var Tween = class Tween extends EventDispatcher {
  static {
    __name(this, "Tween");
  }
  static HINT_MARKER = "#";
  static POOL = [];
  static REMOVE_FROM_JUGGLER = "REMOVE_FROM_JUGGLER";
  _target = null;
  _transitionFunc = null;
  mTransitionName = "";
  _properties = [];
  mStartValues = [];
  _endValues = [];
  mEndValues = [];
  _onStart = null;
  _onUpdate = null;
  mOnRepeat = null;
  _onComplete = null;
  _onStartArgs = null;
  _onUpdateArgs = null;
  _onRepeatArgs = null;
  _onCompleteArgs = null;
  mTotalTime = 0;
  _currentTime = 0;
  mProgress = 0;
  _delay = 0;
  _roundToInt = false;
  mNextTween = null;
  _repeatCount = 1;
  _repeatDelay = 0;
  _reverse = false;
  _currentCycle = -1;
  constructor(e, t, r = "linear") {
    super();
    this.reset(e, t, r);
  }
  reset(e, t, r = "linear") {
    this._target = e ?? null;
    this._currentTime = 0;
    this.mTotalTime = Math.max(1e-4, t);
    this.mProgress = 0;
    this._delay = 0;
    this._repeatDelay = 0;
    this._onStart = null;
    this._onUpdate = null;
    this.mOnRepeat = null;
    this._onComplete = null;
    this._onStartArgs = null;
    this._onUpdateArgs = null;
    this._onRepeatArgs = null;
    this._onCompleteArgs = null;
    this._roundToInt = false;
    this._reverse = false;
    this._repeatCount = 1;
    this._currentCycle = -1;
    this.mNextTween = null;
    if (typeof r == "string") this.transition = r;
    else if (typeof r == "function") this.transitionFunc = r;
    else throw new TypeError("Transition must be either a string or a function");
    this._properties.length = 0;
    this.mStartValues.length = 0;
    this._endValues.length = 0;
    this.mEndValues.length = 0;
    return this;
  }
  animate(e, t) {
    if (this._target == null) return;
    let length = this._properties.length;
    this._properties[length] = Tween.getPropertyName(e);
    this.mStartValues[length] = Number.NaN;
    this._endValues[length] = t;
    this.mEndValues[length] = this.getUpdateFuncFromProperty(e);
  }
  scaleTo(e) {
    this.animate("scaleX", e);
    this.animate("scaleY", e);
  }
  moveTo(e, t) {
    this.animate("x", e);
    this.animate("y", t);
  }
  fadeTo(e) {
    this.animate("alpha", e);
  }
  rotateTo(e, t = "rad") {
    this.animate(`rotation#${t}`, e);
  }
  advanceTime(e) {
    if (e === 0 || (this._repeatCount === 1 && this._currentTime === this.mTotalTime)) return;
    let currentTime = this._currentTime;
    let r = this.mTotalTime - this._currentTime;
    let a = e > r ? e - r : 0;
    this._currentTime += e;
    if (this._currentTime <= 0) return;
    if (this._currentTime > this.mTotalTime) {
      this._currentTime = this.mTotalTime;
    }
    if (this._currentCycle < 0 && currentTime <= 0 && this._currentTime > 0) {
      this._currentCycle++;
      this._onStart?.apply(this, this._onStartArgs ?? []);
    }
    let s = this._currentTime / this.mTotalTime;
    let transitionFunc = this._transitionFunc ?? Transitions.getTransition(Transitions.LINEAR);
    let d = this._reverse && this._currentCycle % 2 === 1;
    this.mProgress = d ? (transitionFunc?.(1 - s) ?? 1 - s) : (transitionFunc?.(s) ?? s);
    for (let i = 0; i < this.mStartValues.length; i++) {
      if (Number.isNaN(this.mStartValues[i] ?? Number.NaN)) {
        this.mStartValues[i] = Number(this._target?.[this._properties[i] ?? ""] ?? 0);
      }
      this.mEndValues[i]?.(this._properties[i] ?? "", this.mStartValues[i] ?? 0, this._endValues[i] ?? 0);
    }
    this._onUpdate?.apply(this, this._onUpdateArgs ?? []);
    if (currentTime < this.mTotalTime && this._currentTime >= this.mTotalTime)
      if (this._repeatCount === 0 || this._repeatCount > 1) {
        this._currentTime = -this._repeatDelay;
        this._currentCycle++;
        if (this._repeatCount > 1) {
          this._repeatCount--;
        }
        this.mOnRepeat?.apply(this, this._onRepeatArgs ?? []);
      } else {
        let onComplete = this._onComplete;
        let onCompleteArgs = this._onCompleteArgs;
        this.dispatchEvent(new FlashEvent(Tween.REMOVE_FROM_JUGGLER));
        onComplete?.apply(this, onCompleteArgs ?? []);
        if (this._currentTime === 0) {
          a = 0;
        }
      }
    if (a !== 0) {
      this.advanceTime(a);
    }
  }
  getEndValue(e) {
    let index = this._properties.indexOf(e);
    if (index === -1) throw new Error(`The property '${e}' is not animated`);
    return this._endValues[index] ?? 0;
  }
  get isComplete() {
    return this._currentTime >= this.mTotalTime && this._repeatCount === 1;
  }
  get target() {
    return this._target;
  }
  get transition() {
    return this.mTransitionName;
  }
  set transition(mTransitionName) {
    this.mTransitionName = mTransitionName;
    this._transitionFunc = Transitions.getTransition(mTransitionName);
    if (this._transitionFunc == null) throw new Error(`Invalid transiton: ${mTransitionName}`);
  }
  get transitionFunc() {
    return this._transitionFunc;
  }
  set transitionFunc(transitionFunc) {
    this.mTransitionName = "custom";
    this._transitionFunc = transitionFunc;
  }
  get totalTime() {
    return this.mTotalTime;
  }
  get currentTime() {
    return this._currentTime;
  }
  get progress() {
    return this.mProgress;
  }
  get delay() {
    return this._delay;
  }
  set delay(delay) {
    this._currentTime = this._currentTime + this._delay - delay;
    this._delay = delay;
  }
  get repeatCount() {
    return this._repeatCount;
  }
  set repeatCount(repeatCount) {
    this._repeatCount = repeatCount;
  }
  get repeatDelay() {
    return this._repeatDelay;
  }
  set repeatDelay(repeatDelay) {
    this._repeatDelay = repeatDelay;
  }
  get reverse() {
    return this._reverse;
  }
  set reverse(reverse) {
    this._reverse = reverse;
  }
  get roundToInt() {
    return this._roundToInt;
  }
  set roundToInt(roundToInt) {
    this._roundToInt = roundToInt;
  }
  get onStart() {
    return this._onStart;
  }
  set onStart(onStart) {
    this._onStart = onStart;
  }
  get onUpdate() {
    return this._onUpdate;
  }
  set onUpdate(onUpdate) {
    this._onUpdate = onUpdate;
  }
  get onRepeat() {
    return this.mOnRepeat;
  }
  set onRepeat(mOnRepeat) {
    this.mOnRepeat = mOnRepeat;
  }
  get onComplete() {
    return this._onComplete;
  }
  set onComplete(onComplete) {
    this._onComplete = onComplete;
  }
  get onStartArgs() {
    return this._onStartArgs;
  }
  set onStartArgs(onStartArgs) {
    this._onStartArgs = onStartArgs;
  }
  get onUpdateArgs() {
    return this._onUpdateArgs;
  }
  set onUpdateArgs(onUpdateArgs) {
    this._onUpdateArgs = onUpdateArgs;
  }
  get onRepeatArgs() {
    return this._onRepeatArgs;
  }
  set onRepeatArgs(onRepeatArgs) {
    this._onRepeatArgs = onRepeatArgs;
  }
  get onCompleteArgs() {
    return this._onCompleteArgs;
  }
  set onCompleteArgs(onCompleteArgs) {
    this._onCompleteArgs = onCompleteArgs;
  }
  get nextTween() {
    return this.mNextTween;
  }
  set nextTween(mNextTween) {
    this.mNextTween = mNextTween;
  }
  static getPropertyHint(e) {
    if (e.indexOf("color") !== -1 || e.indexOf("Color") !== -1) return "rgb";
    let index = e.indexOf(Tween.HINT_MARKER);
    return index !== -1 ? e.substring(index + 1) : null;
  }
  static getPropertyName(e) {
    let index = e.indexOf(Tween.HINT_MARKER);
    return index !== -1 ? e.substring(0, index) : e;
  }
  static fromPool(e, t, r = "linear") {
    let a = Tween.POOL.pop();
    return a ? a.reset(e, t, r) : new Tween(e, t, r);
  }
  static toPool(tween) {
    tween._onStart = null;
    tween._onUpdate = null;
    tween.mOnRepeat = null;
    tween._onComplete = null;
    tween._onStartArgs = null;
    tween._onUpdateArgs = null;
    tween._onRepeatArgs = null;
    tween._onCompleteArgs = null;
    tween._target = null;
    tween._transitionFunc = null;
    Tween.POOL.push(tween);
  }
  getUpdateFuncFromProperty(e) {
    switch (Tween.getPropertyHint(e)) {
      case null:
        return this.updateStandard;
      case "rgb":
        return this.updateRgb;
      case "rad":
        return this.updateRad;
      case "deg":
        return this.updateDeg;
      default:
        return this.updateStandard;
    }
  }
  updateStandard = __name((e, t, r) => {
    let a = t + this.mProgress * (r - t);
    if (this._roundToInt) {
      a = Math.round(a);
    }
    if (this._target != null) {
      this._target[e] = a;
    }
  }, "updateStandard");
  updateRgb = __name((e, t, r) => {
    let a = t >>> 0;
    let s = r >>> 0;
    let o = (a >> 24) & 255;
    let d = (a >> 16) & 255;
    let c = (a >> 8) & 255;
    let f = a & 255;
    let l = (s >> 24) & 255;
    let b = (s >> 16) & 255;
    let _ = (s >> 8) & 255;
    let u = s & 255;
    let p = o + (l - o) * this.mProgress;
    let m = d + (b - d) * this.mProgress;
    let v = c + (_ - c) * this.mProgress;
    let w = f + (u - f) * this.mProgress;
    if (this._target != null) {
      this._target[e] = ((p << 24) | (m << 16) | (v << 8) | w) >>> 0;
    }
  }, "updateRgb");
  updateRad = __name((e, t, r) => {
    this.updateAngle(Math.PI, e, t, r);
  }, "updateRad");
  updateDeg = __name((e, t, r) => {
    this.updateAngle(180, e, t, r);
  }, "updateDeg");
  updateAngle(e, t, r, a) {
    for (; Math.abs(a - r) > e;)
      if (r < a) {
        a -= 2 * e;
      } else {
        a += 2 * e;
      }
    this.updateStandard(t, r, a);
  }
};
