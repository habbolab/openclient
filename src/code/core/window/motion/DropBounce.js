var DropBounce = class extends Interval {
  static {
    __name(this, "DropBounce");
  }
  _height;
  _offset = 0;
  constructor(windowModel, t, height) {
    super(windowModel, t);
    this._height = height;
  }
  start() {
    super.start();
    if (this.target) {
      this._offset = this.target.y;
      this.target.y = this._offset - this._height;
    }
  }
  update(e) {
    super.update(e);
    if (this.target) {
      this.target.y = this._offset - this._height + this.getBounceOffset(e) * this._height;
    }
  }
  getBounceOffset(e) {
    return e < 0.364
      ? 7.5625 * e * e
      : e < 0.727
        ? ((e -= 0.545), 7.5625 * e * e + 0.75)
        : e < 0.909
          ? ((e -= 0.9091), 7.5625 * e * e + 0.9375)
          : ((e -= 0.955), 7.5625 * e * e + 0.984375);
  }
  stop() {
    if (this.target) {
      this.target.y = this._offset;
    }
    super.stop();
  }
};
