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
  constructor(windowModel, t, deltaX, deltaY, s, numJumps) {
    super(windowModel, t);
    this._deltaX = deltaX;
    this._deltaY = deltaY;
    this._height = -s;
    this._numJumps = numJumps;
  }
  start() {
    super.start();
    if (this.target) {
      this._initialX = this.target.x;
      this._initialY = this.target.y;
    }
  }
  update(e) {
    super.update(e);
    if (this.target) {
      this.target.x = this._initialX + this._deltaX * e;
      this.target.y =
        this._initialY + this._height * Math.abs(Math.sin(e * Math.PI * this._numJumps)) + this._deltaY * e;
    }
  }
};
