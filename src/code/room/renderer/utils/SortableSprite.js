var SortableSprite = class SortableSprite {
  static {
    __name(this, "SortableSprite");
  }
  static Z_INFINITY = 1e8;
  _x = Number.NaN;
  _y = Number.NaN;
  _z = Number.NaN;
  _sprite = null;
  name = "";
  additional = false;
  _re5281da1ca022a = true;
  _r1e757590655f38 = null;
  _re0f33ef105bb9e = -1;
  _r0c0f240541ea59 = false;
  _r630dcb40a9f136 = 1 / 0;
  _r76b8ab45aae236 = 1 / 0;
  constructor() {
    this._x = this._y = this._z = 0;
  }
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
  _r8b6d93cf3266be(e, t) {
    return this._re5281da1ca022a
      ? (Math.abs(e - this._x) <= this._r630dcb40a9f136 && Math.abs(t - this._y) <= this._r76b8ab45aae236) ||
          this._re0f33ef105bb9e !== this._sprite?.updateId
      : false;
  }
  dispose() {
    this._sprite = null;
    this._z = -SortableSprite.Z_INFINITY;
  }
};
