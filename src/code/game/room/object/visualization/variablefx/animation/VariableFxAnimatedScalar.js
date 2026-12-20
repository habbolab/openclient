var VariableFxAnimatedScalar = class VariableFxAnimatedScalar {
  static {
    __name(this, "AnimatedScalar");
  }
  static MAX_INTEGRATION_STEP_MS = 8;
  _acceleration;
  _deceleration;
  _lastUpdateTimeMs = 0;
  _maxSpeed;
  _settleEpsilon;
  _currentSpeed = 0;
  _target = 0;
  _value = 0;
  constructor(e, t, r, a = null) {
    this._acceleration = Math.max(0, e);
    this._deceleration = Math.max(0, a == null ? e : Number(a));
    this._maxSpeed = Math.max(0, t);
    this._settleEpsilon = Math.max(0, r);
  }
  get value() {
    return this._value;
  }
  snapTo(e, lastUpdateTimeMs) {
    this._lastUpdateTimeMs = lastUpdateTimeMs;
    this._currentSpeed = 0;
    this._target = e;
    this._value = e;
  }
  setTarget(target, lastUpdateTimeMs) {
    this.update(lastUpdateTimeMs);
    this._target = target;
    this._lastUpdateTimeMs = lastUpdateTimeMs;
    let r = this.resolveDirectionToTarget();
    if (r === 0) {
      this.settle();
      return;
    }
    this._currentSpeed = r * Math.min(Math.abs(this._currentSpeed), this._maxSpeed);
  }
  needsUpdate(e, t) {
    return t > 0 && Math.trunc(this._target * t) !== Math.trunc(this._value * t)
      ? true
      : Math.abs(this._target - this._value) > this._settleEpsilon ||
          Math.abs(this._currentSpeed) > this._settleEpsilon;
  }
  update(lastUpdateTimeMs) {
    let t = Math.max(0, lastUpdateTimeMs - this._lastUpdateTimeMs);
    if (t <= 0 || this.isSettled()) {
      this._lastUpdateTimeMs = lastUpdateTimeMs;
      return false;
    }
    let value = this._value;
    for (; t > 0 && !this.isSettled();) {
      let a = Math.min(t, VariableFxAnimatedScalar.MAX_INTEGRATION_STEP_MS);
      this.integrateStep(a);
      t -= a;
    }
    this._lastUpdateTimeMs = lastUpdateTimeMs;
    return this._value !== value;
  }
  settle() {
    let e = this._value !== this._target || this._currentSpeed !== 0;
    this._value = this._target;
    this._currentSpeed = 0;
    return e;
  }
  integrateStep(e) {
    let t = this._target - this._value;
    let r = VariableFxAnimatedScalar.sign(t);
    if (r === 0 || Math.abs(t) <= this._settleEpsilon) {
      this.settle();
      return;
    }
    let a = this.resolveAcceleration(r);
    let s = this._value + this._currentSpeed * e + 0.5 * a * e * e;
    let o = this._currentSpeed + a * e;
    if (VariableFxAnimatedScalar.sign(this._target - s) !== r || Math.abs(this._target - s) <= this._settleEpsilon) {
      this.settle();
      return;
    }
    if (this._maxSpeed > 0 && Math.abs(o) > this._maxSpeed) {
      o = VariableFxAnimatedScalar.sign(o) * this._maxSpeed;
    }
    if (
      this._currentSpeed !== 0 &&
      VariableFxAnimatedScalar.sign(o) !== VariableFxAnimatedScalar.sign(this._currentSpeed) &&
      VariableFxAnimatedScalar.sign(a) !== r
    ) {
      o = 0;
    }
    this._value = s;
    this._currentSpeed = o;
  }
  resolveAcceleration(e) {
    let t = this._currentSpeed * e;
    return t < 0
      ? e * this._acceleration
      : (this._deceleration > 0 ? (t * t) / (2 * this._deceleration) : 0) >= Math.abs(this._target - this._value)
        ? -e * this._deceleration
        : (this._maxSpeed > 0 && t >= this._maxSpeed) || this._acceleration <= 0
          ? 0
          : e * this._acceleration;
  }
  resolveDirectionToTarget() {
    let e = this._target - this._value;
    return Math.abs(e) <= this._settleEpsilon ? 0 : VariableFxAnimatedScalar.sign(e);
  }
  isSettled() {
    return (
      Math.abs(this._target - this._value) <= this._settleEpsilon && Math.abs(this._currentSpeed) <= this._settleEpsilon
    );
  }
  static sign(e) {
    return e > 0 ? 1 : e < 0 ? -1 : 0;
  }
};
