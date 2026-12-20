var DropBounce = class extends Interval {
  static {
    __name(this, "DropBounce");
  }
  _height;
  _offset = 0;
  constructor(windowModel, duration, height) {
    super(windowModel, duration);
    this._height = height;
  }
  start() {
    super.start();
    if (this.target) {
      this._offset = this.target.y;
      this.target.y = this._offset - this._height;
    }
  }
  update(progress) {
    super.update(progress);
    if (this.target) {
      this.target.y = this._offset - this._height + this.getBounceOffset(progress) * this._height;
    }
  }
  getBounceOffset(progress) {
    return progress < 0.364
      ? 7.5625 * progress * progress
      : progress < 0.727
        ? ((progress -= 0.545), 7.5625 * progress * progress + 0.75)
        : progress < 0.909
          ? ((progress -= 0.9091), 7.5625 * progress * progress + 0.9375)
          : ((progress -= 0.955), 7.5625 * progress * progress + 0.984375);
  }
  stop() {
    if (this.target) {
      this.target.y = this._offset;
    }
    super.stop();
  }
};
