var RoomFloorHole = class {
  static {
    __name(this, "RoomFloorHole");
  }
  _x;
  _y;
  _width;
  _height;
  constructor(e, t, width, height) {
    this._x = e;
    this._y = t;
    this._width = width;
    this._height = height;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
};
