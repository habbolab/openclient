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
  constructor(target, time, transition = "linear") {
    super();
    this.reset(target, time, transition);
  }
  reset(target, time, transition = "linear") {
    this._target = target ?? null;
    this._currentTime = 0;
    this.mTotalTime = Math.max(1e-4, time);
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
    if (typeof transition == "string") this.transition = transition;
    else if (typeof transition == "function") this.transitionFunc = transition;
    else throw new TypeError("Transition must be either a string or a function");
    this._properties.length = 0;
    this.mStartValues.length = 0;
    this._endValues.length = 0;
    this.mEndValues.length = 0;
    return this;
  }
  animate(property, endValue) {
    if (this._target == null) return;
    let length = this._properties.length;
    this._properties[length] = Tween.getPropertyName(property);
    this.mStartValues[length] = Number.NaN;
    this._endValues[length] = endValue;
    this.mEndValues[length] = this.getUpdateFuncFromProperty(property);
  }
  scaleTo(scale) {
    this.animate("scaleX", scale);
    this.animate("scaleY", scale);
  }
  moveTo(x, y) {
    this.animate("x", x);
    this.animate("y", y);
  }
  fadeTo(alpha) {
    this.animate("alpha", alpha);
  }
  rotateTo(angle, unit = "rad") {
    this.animate(`rotation#${unit}`, angle);
  }
  advanceTime(deltaTime) {
    if (deltaTime === 0 || (this._repeatCount === 1 && this._currentTime === this.mTotalTime)) return;
    let currentTime = this._currentTime;
    let remainingTime = this.mTotalTime - this._currentTime;
    let overflowTime = deltaTime > remainingTime ? deltaTime - remainingTime : 0;
    this._currentTime += deltaTime;
    if (this._currentTime <= 0) return;
    if (this._currentTime > this.mTotalTime) {
      this._currentTime = this.mTotalTime;
    }
    if (this._currentCycle < 0 && currentTime <= 0 && this._currentTime > 0) {
      this._currentCycle++;
      this._onStart?.apply(this, this._onStartArgs ?? []);
    }
    let ratio = this._currentTime / this.mTotalTime;
    let transitionFunc = this._transitionFunc ?? Transitions.getTransition(Transitions.LINEAR);
    let reversed = this._reverse && this._currentCycle % 2 === 1;
    this.mProgress = reversed ? (transitionFunc?.(1 - ratio) ?? 1 - ratio) : (transitionFunc?.(ratio) ?? ratio);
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
          overflowTime = 0;
        }
      }
    if (overflowTime !== 0) {
      this.advanceTime(overflowTime);
    }
  }
  getEndValue(property) {
    let index = this._properties.indexOf(property);
    if (index === -1) throw new Error(`The property '${property}' is not animated`);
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
  static getPropertyHint(property) {
    if (property.indexOf("color") !== -1 || property.indexOf("Color") !== -1) return "rgb";
    let index = property.indexOf(Tween.HINT_MARKER);
    return index !== -1 ? property.substring(index + 1) : null;
  }
  static getPropertyName(property) {
    let index = property.indexOf(Tween.HINT_MARKER);
    return index !== -1 ? property.substring(0, index) : property;
  }
  static fromPool(target, time, transition = "linear") {
    let pooledTween = Tween.POOL.pop();
    return pooledTween ? pooledTween.reset(target, time, transition) : new Tween(target, time, transition);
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
  getUpdateFuncFromProperty(property) {
    switch (Tween.getPropertyHint(property)) {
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
  updateStandard = __name((property, startValue, endValue) => {
    let value = startValue + this.mProgress * (endValue - startValue);
    if (this._roundToInt) {
      value = Math.round(value);
    }
    if (this._target != null) {
      this._target[property] = value;
    }
  }, "updateStandard");
  updateRgb = __name((property, startValue, endValue) => {
    let startArgb = startValue >>> 0;
    let endArgb = endValue >>> 0;
    let startAlpha = (startArgb >> 24) & 255;
    let startRed = (startArgb >> 16) & 255;
    let startGreen = (startArgb >> 8) & 255;
    let startBlue = startArgb & 255;
    let endAlpha = (endArgb >> 24) & 255;
    let endRed = (endArgb >> 16) & 255;
    let endGreen = (endArgb >> 8) & 255;
    let endBlue = endArgb & 255;
    let alpha = startAlpha + (endAlpha - startAlpha) * this.mProgress;
    let red = startRed + (endRed - startRed) * this.mProgress;
    let green = startGreen + (endGreen - startGreen) * this.mProgress;
    let blue = startBlue + (endBlue - startBlue) * this.mProgress;
    if (this._target != null) {
      this._target[property] = ((alpha << 24) | (red << 16) | (green << 8) | blue) >>> 0;
    }
  }, "updateRgb");
  updateRad = __name((property, startValue, endValue) => {
    this.updateAngle(Math.PI, property, startValue, endValue);
  }, "updateRad");
  updateDeg = __name((property, startValue, endValue) => {
    this.updateAngle(180, property, startValue, endValue);
  }, "updateDeg");
  updateAngle(halfTurn, property, startValue, endValue) {
    for (; Math.abs(endValue - startValue) > halfTurn;)
      if (startValue < endValue) {
        endValue -= 2 * halfTurn;
      } else {
        endValue += 2 * halfTurn;
      }
    this.updateStandard(property, startValue, endValue);
  }
};
