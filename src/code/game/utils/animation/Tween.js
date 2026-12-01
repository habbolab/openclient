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
    let r = this._properties.length;
    this._properties[r] = Tween.getPropertyName(e);
    this.mStartValues[r] = Number.NaN;
    this._endValues[r] = t;
    this.mEndValues[r] = this.getUpdateFuncFromProperty(e);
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
    let t = this._currentTime;
    let r = this.mTotalTime - this._currentTime;
    let a = e > r ? e - r : 0;
    this._currentTime += e;
    if (this._currentTime <= 0) return;
    if (this._currentTime > this.mTotalTime) {
      this._currentTime = this.mTotalTime;
    }
    if (this._currentCycle < 0 && t <= 0 && this._currentTime > 0) {
      this._currentCycle++;
      this._onStart?.apply(this, this._onStartArgs ?? []);
    }
    let s = this._currentTime / this.mTotalTime;
    let o = this._transitionFunc ?? Transitions.getTransition(Transitions.LINEAR);
    let d = this._reverse && this._currentCycle % 2 === 1;
    this.mProgress = d ? (o?.(1 - s) ?? 1 - s) : (o?.(s) ?? s);
    for (let c = 0; c < this.mStartValues.length; c++) {
      if (Number.isNaN(this.mStartValues[c] ?? Number.NaN)) {
        this.mStartValues[c] = Number(this._target?.[this._properties[c] ?? ""] ?? 0);
      }
      this.mEndValues[c]?.(this._properties[c] ?? "", this.mStartValues[c] ?? 0, this._endValues[c] ?? 0);
    }
    this._onUpdate?.apply(this, this._onUpdateArgs ?? []);
    if (t < this.mTotalTime && this._currentTime >= this.mTotalTime)
      if (this._repeatCount === 0 || this._repeatCount > 1) {
        this._currentTime = -this._repeatDelay;
        this._currentCycle++;
        if (this._repeatCount > 1) {
          this._repeatCount--;
        }
        this.mOnRepeat?.apply(this, this._onRepeatArgs ?? []);
      } else {
        let c = this._onComplete;
        let f = this._onCompleteArgs;
        this.dispatchEvent(new FlashEvent(Tween.REMOVE_FROM_JUGGLER));
        c?.apply(this, f ?? []);
        if (this._currentTime === 0) {
          a = 0;
        }
      }
    if (a !== 0) {
      this.advanceTime(a);
    }
  }
  getEndValue(e) {
    let t = this._properties.indexOf(e);
    if (t === -1) throw new Error(`The property '${e}' is not animated`);
    return this._endValues[t] ?? 0;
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
  set transition(e) {
    this.mTransitionName = e;
    this._transitionFunc = Transitions.getTransition(e);
    if (this._transitionFunc == null) throw new Error(`Invalid transiton: ${e}`);
  }
  get transitionFunc() {
    return this._transitionFunc;
  }
  set transitionFunc(e) {
    this.mTransitionName = "custom";
    this._transitionFunc = e;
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
  set delay(e) {
    this._currentTime = this._currentTime + this._delay - e;
    this._delay = e;
  }
  get repeatCount() {
    return this._repeatCount;
  }
  set repeatCount(e) {
    this._repeatCount = e;
  }
  get repeatDelay() {
    return this._repeatDelay;
  }
  set repeatDelay(e) {
    this._repeatDelay = e;
  }
  get reverse() {
    return this._reverse;
  }
  set reverse(e) {
    this._reverse = e;
  }
  get roundToInt() {
    return this._roundToInt;
  }
  set roundToInt(e) {
    this._roundToInt = e;
  }
  get onStart() {
    return this._onStart;
  }
  set onStart(e) {
    this._onStart = e;
  }
  get onUpdate() {
    return this._onUpdate;
  }
  set onUpdate(e) {
    this._onUpdate = e;
  }
  get onRepeat() {
    return this.mOnRepeat;
  }
  set onRepeat(e) {
    this.mOnRepeat = e;
  }
  get onComplete() {
    return this._onComplete;
  }
  set onComplete(e) {
    this._onComplete = e;
  }
  get onStartArgs() {
    return this._onStartArgs;
  }
  set onStartArgs(e) {
    this._onStartArgs = e;
  }
  get onUpdateArgs() {
    return this._onUpdateArgs;
  }
  set onUpdateArgs(e) {
    this._onUpdateArgs = e;
  }
  get onRepeatArgs() {
    return this._onRepeatArgs;
  }
  set onRepeatArgs(e) {
    this._onRepeatArgs = e;
  }
  get onCompleteArgs() {
    return this._onCompleteArgs;
  }
  set onCompleteArgs(e) {
    this._onCompleteArgs = e;
  }
  get nextTween() {
    return this.mNextTween;
  }
  set nextTween(e) {
    this.mNextTween = e;
  }
  static getPropertyHint(e) {
    if (e.indexOf("color") !== -1 || e.indexOf("Color") !== -1) return "rgb";
    let t = e.indexOf(Tween.HINT_MARKER);
    return t !== -1 ? e.substring(t + 1) : null;
  }
  static getPropertyName(e) {
    let t = e.indexOf(Tween.HINT_MARKER);
    return t !== -1 ? e.substring(0, t) : e;
  }
  static fromPool(e, t, r = "linear") {
    let a = Tween.POOL.pop();
    return a ? a.reset(e, t, r) : new Tween(e, t, r);
  }
  static toPool(e) {
    e._onStart = null;
    e._onUpdate = null;
    e.mOnRepeat = null;
    e._onComplete = null;
    e._onStartArgs = null;
    e._onUpdateArgs = null;
    e._onRepeatArgs = null;
    e._onCompleteArgs = null;
    e._target = null;
    e._transitionFunc = null;
    Tween.POOL.push(e);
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
