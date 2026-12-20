var AnimationFrameData = class {
  static {
    __name(this, "AnimationFrameData");
  }
  _id;
  _x;
  _y;
  _randomX;
  _randomY;
  _repeats;
  constructor(e, t, r, randomX, randomY, repeats) {
    this._id = e;
    this._x = t;
    this._y = r;
    this._randomX = randomX;
    this._randomY = randomY;
    this._repeats = repeats;
  }
  get id() {
    return this._id;
  }
  hasDirectionalOffsets() {
    return false;
  }
  getX(e) {
    return this._x;
  }
  getY(e) {
    return this._y;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._x;
  }
  get randomX() {
    return this._randomX;
  }
  get randomY() {
    return this._randomY;
  }
  get repeats() {
    return this._repeats;
  }
};
