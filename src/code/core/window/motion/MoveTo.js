var MoveTo = class extends Interval {
  static {
    __name(this, "MoveTo");
  }
  _initialX = 0;
  _initialY = 0;
  _moveToX;
  _moveToY;
  _deltaX = 0;
  _deltaY = 0;
  constructor(windowModel, duration, moveToX, moveToY) {
    super(windowModel, duration);
    this._moveToX = moveToX;
    this._moveToY = moveToY;
  }
  start() {
    super.start();
    if (this.target) {
      this._initialX = this.target.x;
      this._initialY = this.target.y;
      this._deltaX = this._moveToX - this._initialX;
      this._deltaY = this._moveToY - this._initialY;
    }
  }
  update(progress) {
    if (this.target) {
      this.target.x = this._initialX + this._deltaX * progress;
      this.target.y = this._initialY + this._deltaY * progress;
    }
  }
};
