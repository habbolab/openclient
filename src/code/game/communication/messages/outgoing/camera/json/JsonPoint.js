var JsonPoint = class {
  static {
    __name(this, "JsonPoint");
  }
  _x;
  _y;
  constructor(x, y) {
    this._x = x | 0;
    this._y = y | 0;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  toJSON() {
    return { x: this._x, y: this._y };
  }
};
