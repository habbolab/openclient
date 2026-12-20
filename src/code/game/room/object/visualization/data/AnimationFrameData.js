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
  constructor(id, x, y, randomX, randomY, repeats) {
    this._id = id;
    this._x = x;
    this._y = y;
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
  getX(direction) {
    return this._x;
  }
  getY(direction) {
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
