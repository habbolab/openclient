var JumpBy = class extends Interval {
  static {
    __name(this, "JumpBy");
  }
  _initialX = 0;
  _initialY = 0;
  _deltaX;
  _deltaY;
  _height;
  _numJumps;
  constructor(windowModel, duration, deltaX, deltaY, height, numJumps) {
    super(windowModel, duration);
    this._deltaX = deltaX;
    this._deltaY = deltaY;
    this._height = -height;
    this._numJumps = numJumps;
  }
  start() {
    super.start();
    if (this.target) {
      this._initialX = this.target.x;
      this._initialY = this.target.y;
    }
  }
  update(progress) {
    super.update(progress);
    if (this.target) {
      this.target.x = this._initialX + this._deltaX * progress;
      this.target.y =
        this._initialY +
        this._height * Math.abs(Math.sin(progress * Math.PI * this._numJumps)) +
        this._deltaY * progress;
    }
  }
};
