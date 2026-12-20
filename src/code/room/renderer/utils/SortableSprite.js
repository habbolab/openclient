var SortableSprite = class SortableSprite {
  static {
    __name(this, "SortableSprite");
  }
  static Z_INFINITY = 1e8;
  _x = 0;
  _y = 0;
  _z = 0;
  _sprite = null;
  name = "";
  additional = false;
  get x() {
    return this._x;
  }
  set x(x) {
    this._x = x;
  }
  get y() {
    return this._y;
  }
  set y(y) {
    this._y = y;
  }
  get z() {
    return this._z;
  }
  set z(z) {
    this._z = z;
  }
  get sprite() {
    return this._sprite;
  }
  set sprite(sprite) {
    this._sprite = sprite;
  }
  dispose() {
    this._sprite = null;
    this._z = -SortableSprite.Z_INFINITY;
  }
};
