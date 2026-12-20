var ResizeTo = class extends Interval {
  static {
    __name(this, "ResizeTo");
  }
  _startWidth = 0;
  _startHeight = 0;
  _endWidth;
  _endHeight;
  _deltaWidth = 0;
  _deltaHeight = 0;
  constructor(windowModel, duration, endWidth, endHeight) {
    super(windowModel, duration);
    this._endWidth = endWidth;
    this._endHeight = endHeight;
  }
  start() {
    super.start();
    if (this.target) {
      this._startWidth = this.target.width;
      this._startHeight = this.target.height;
      this._deltaWidth = this._endWidth - this._startWidth;
      this._deltaHeight = this._endHeight - this._startHeight;
    }
  }
  update(progress) {
    if (this.target) {
      this.target.width = this._startWidth + this._deltaWidth * progress;
      this.target.height = this._startHeight + this._deltaHeight * progress;
    }
  }
};
