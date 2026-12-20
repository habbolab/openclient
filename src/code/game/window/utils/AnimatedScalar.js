var AnimatedScalar = class AnimatedScalar {
  static {
    __name(this, "AnimatedScalar");
  }
  static MAX_INTEGRATION_STEP_MS = 8;
  _acceleration;
  _maxSpeed;
  _settleEpsilon;
  _lastUpdateTimeMs = 0;
  _currentSpeed = 0;
  _target = 0;
  _value = 0;
  constructor(acceleration, maxSpeed, settleEpsilon) {
    this._acceleration = Math.max(0, acceleration);
    this._maxSpeed = Math.max(0, maxSpeed);
    this._settleEpsilon = Math.max(0, settleEpsilon);
  }
  get value() {
    return this._value;
  }
  snapTo(value, lastUpdateTimeMs) {
    this._lastUpdateTimeMs = lastUpdateTimeMs;
    this._currentSpeed = 0;
    this._target = value;
    this._value = value;
  }
  setTarget(target, lastUpdateTimeMs) {
    this.update(lastUpdateTimeMs);
    this._target = target;
    this._lastUpdateTimeMs = lastUpdateTimeMs;
    let direction = this.resolveDirectionToTarget();
    if (direction === 0) {
      this.settle();
      return;
    }
    this._currentSpeed = direction * Math.min(Math.abs(this._currentSpeed), this._maxSpeed);
  }
  needsUpdate(timeMs, precision = 1) {
    return precision > 0 && ((this._target * precision) | 0) !== ((this._value * precision) | 0)
      ? true
      : Math.abs(this._target - this._value) > this._settleEpsilon ||
          Math.abs(this._currentSpeed) > this._settleEpsilon;
  }
  update(lastUpdateTimeMs) {
    let remainingMs = Math.max(0, lastUpdateTimeMs - this._lastUpdateTimeMs);
    if (remainingMs <= 0 || this.isSettled()) {
      this._lastUpdateTimeMs = lastUpdateTimeMs;
      return false;
    }
    let value = this._value;
    for (; remainingMs > 0 && !this.isSettled();) {
      let stepMs = Math.min(remainingMs, AnimatedScalar.MAX_INTEGRATION_STEP_MS);
      this.integrateStep(stepMs);
      remainingMs -= stepMs;
    }
    this._lastUpdateTimeMs = lastUpdateTimeMs;
    return this._value !== value;
  }
  settle() {
    let changed = this._value !== this._target || this._currentSpeed !== 0;
    this._value = this._target;
    this._currentSpeed = 0;
    return changed;
  }
  integrateStep(stepMs) {
    let distance = this._target - this._value;
    let direction = this.sign(distance);
    if (direction === 0 || Math.abs(distance) <= this._settleEpsilon) {
      this.settle();
      return;
    }
    let acceleration = this.resolveAcceleration(direction);
    let nextValue = this._value + this._currentSpeed * stepMs + 0.5 * acceleration * stepMs * stepMs;
    let nextSpeed = this._currentSpeed + acceleration * stepMs;
    if (
      this.sign(this._target - nextValue) !== direction ||
      Math.abs(this._target - nextValue) <= this._settleEpsilon
    ) {
      this.settle();
      return;
    }
    if (this._maxSpeed > 0 && Math.abs(nextSpeed) > this._maxSpeed) {
      nextSpeed = this.sign(nextSpeed) * this._maxSpeed;
    }
    if (
      this._currentSpeed !== 0 &&
      this.sign(nextSpeed) !== this.sign(this._currentSpeed) &&
      this.sign(acceleration) !== direction
    ) {
      nextSpeed = 0;
    }
    this._value = nextValue;
    this._currentSpeed = nextSpeed;
  }
  resolveAcceleration(direction) {
    if (this._acceleration <= 0) return 0;
    let speedTowardTarget = this._currentSpeed * direction;
    return speedTowardTarget < 0
      ? direction * this._acceleration
      : (speedTowardTarget * speedTowardTarget) / (2 * this._acceleration) >= Math.abs(this._target - this._value)
        ? -direction * this._acceleration
        : this._maxSpeed > 0 && speedTowardTarget >= this._maxSpeed
          ? 0
          : direction * this._acceleration;
  }
  resolveDirectionToTarget() {
    let distance = this._target - this._value;
    return Math.abs(distance) <= this._settleEpsilon ? 0 : this.sign(distance);
  }
  isSettled() {
    return (
      Math.abs(this._target - this._value) <= this._settleEpsilon && Math.abs(this._currentSpeed) <= this._settleEpsilon
    );
  }
  sign(value) {
    return value > 0 ? 1 : value < 0 ? -1 : 0;
  }
};
