var AnimatedColor = class {
  static {
    __name(this, "AnimatedColor");
  }
  _durationMs;
  _source = 0;
  _startTimeMs = 0;
  _target = 0;
  _value = 0;
  constructor(e) {
    this._durationMs = Math.max(0, e);
  }
  get value() {
    return this._value;
  }
  snapTo(e, startTimeMs) {
    let r = this.normalizeColor(e);
    this._source = r;
    this._startTimeMs = startTimeMs;
    this._target = r;
    this._value = r;
  }
  setTarget(e, startTimeMs) {
    let r = this.normalizeColor(e);
    if (r !== this._target) {
      this.update(startTimeMs);
      this._source = this._value;
      this._startTimeMs = startTimeMs;
      this._target = r;
    }
  }
  needsUpdate(e) {
    return this._value !== this._target;
  }
  update(e) {
    let value = this._value;
    if (this._durationMs === 0 || e >= this._startTimeMs + this._durationMs) {
      this._value = this._target;
      return value !== this._value;
    }
    let r = Math.max(0, (e - this._startTimeMs) / this._durationMs);
    this._value = this.fromRgb(
      this.interpolateChannel((this._source >> 16) & 255, (this._target >> 16) & 255, r),
      this.interpolateChannel((this._source >> 8) & 255, (this._target >> 8) & 255, r),
      this.interpolateChannel(this._source & 255, this._target & 255, r),
    );
    return value !== this._value;
  }
  fromRgb(e, t, r) {
    return (e << 16) | (t << 8) | r;
  }
  interpolateChannel(e, t, r) {
    return Math.round(e + (t - e) * r);
  }
  normalizeColor(e) {
    return e & 16777215;
  }
};
