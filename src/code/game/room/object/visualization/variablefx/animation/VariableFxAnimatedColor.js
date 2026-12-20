var VariableFxAnimatedColor = class {
  static {
    __name(this, "AnimatedColor");
  }
  _durationMs;
  _source = 0;
  _startTimeMs = 0;
  _target = 0;
  _value = 0;
  constructor(durationMs) {
    this._durationMs = Math.max(0, Math.trunc(durationMs));
  }
  get value() {
    return this._value;
  }
  snapTo(rgb, startTimeMs) {
    let color = this.normalizeColor(rgb);
    this._source = color;
    this._startTimeMs = startTimeMs;
    this._target = color;
    this._value = color;
  }
  setTarget(rgb, startTimeMs) {
    this.update(startTimeMs);
    this._source = this._value;
    this._startTimeMs = startTimeMs;
    this._target = this.normalizeColor(rgb);
  }
  needsUpdate(timeMs) {
    return this._value !== this._target;
  }
  update(timeMs) {
    let value = this._value;
    if (this._durationMs === 0 || timeMs >= this._startTimeMs + this._durationMs) {
      this._value = this._target;
      return value !== this._value;
    }
    let progress = Math.max(0, (timeMs - this._startTimeMs) / this._durationMs);
    this._value = this.fromRgb(
      this.interpolateChannel((this._source >> 16) & 255, (this._target >> 16) & 255, progress),
      this.interpolateChannel((this._source >> 8) & 255, (this._target >> 8) & 255, progress),
      this.interpolateChannel(this._source & 255, this._target & 255, progress),
    );
    return value !== this._value;
  }
  fromRgb(red, green, blue) {
    return (red << 16) | (green << 8) | blue;
  }
  interpolateChannel(from, to, progress) {
    return Math.round(from + (to - from) * progress);
  }
  normalizeColor(color) {
    return color & 16777215;
  }
};
