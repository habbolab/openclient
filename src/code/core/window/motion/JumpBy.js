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
  constructor(e, t, r, a, s, o) {
    super(e, t);
    this._deltaX = r;
    this._deltaY = a;
    this._height = -s;
    this._numJumps = o;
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
