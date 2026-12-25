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
  isOnScreen = true;
  panningArea = null;
  lastUpdateId = -1;
  isReused = false;
  hitRangeX = 1 / 0;
  hitRangeY = 1 / 0;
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
  mayContainPoint(x, y) {
    return this.isOnScreen
      ? (Math.abs(x - this._x) <= this.hitRangeX && Math.abs(y - this._y) <= this.hitRangeY) ||
          this.lastUpdateId !== this._sprite?.updateId
      : false;
  }
  dispose() {
    this._sprite = null;
    this._z = -SortableSprite.Z_INFINITY;
  }
};
