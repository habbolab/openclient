var RoomObjectSpriteData = class {
  static {
    __name(this, "RoomObjectSpriteData");
  }
  _objectId = 0;
  _x = 0;
  _y = 0;
  z = 0;
  name = "";
  blendMode = "";
  flipH = false;
  skew = 0;
  frame = false;
  color = "";
  alpha = 0;
  _width = 0;
  _height = 0;
  objectType = "";
  posture = "";
  get objectId() {
    return this._objectId;
  }
  set objectId(e) {
    this._objectId = e | 0;
  }
  get x() {
    return this._x;
  }
  set x(e) {
    this._x = e | 0;
  }
  get y() {
    return this._y;
  }
  set y(e) {
    this._y = e | 0;
  }
  get width() {
    return this._width;
  }
  set width(e) {
    this._width = e | 0;
  }
  get height() {
    return this._height;
  }
  set height(e) {
    this._height = e | 0;
  }
};
