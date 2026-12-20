var MoveBy = class extends MoveTo {
  static {
    __name(this, "MoveBy");
  }
  constructor(windowModel, duration, moveToX, moveToY) {
    super(windowModel, duration, moveToX, moveToY);
  }
  start() {
    if (this.target) {
      this._moveToX = this.target.x + this._moveToX;
      this._moveToY = this.target.y + this._moveToY;
    }
    super.start();
  }
};
