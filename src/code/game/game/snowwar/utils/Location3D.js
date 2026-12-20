var Location3D = class Location3D {
  constructor(e, t, r) {
    this._x = e;
    this._y = t;
    this._z = r;
  }
  static {
    __name(this, "Location3D");
  }
  _disposed = false;
  dispose() {
    this._x = 0;
    this._y = 0;
    this._z = 0;
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get z() {
    return this._z;
  }
  changeLocation(e, t, r) {
    this._x = e;
    this._y = t;
    this._z = r;
  }
  change2DLocation(e, t) {
    this._x = e;
    this._y = t;
  }
  changeLocationToLocation(location3D) {
    this._x = location3D._x;
    this._y = location3D._y;
    this._z = location3D._z;
  }
  distanceTo(location3D) {
    let t = location3D._x - this._x;
    let r = location3D._y - this._y;
    let a = location3D._z - this._z;
    return Math.abs(t) + Math.abs(r) + Math.abs(a);
  }
  directionTo(location3D) {
    if (location3D._x === this._x && location3D._y === this._y) return null;
    let t = location3D._x - this._x;
    let r = location3D._y - this._y;
    let angleFromComponents = Direction360.getAngleFromComponents(t, r);
    return Direction360.direction360ValueToDirection8(angleFromComponents);
  }
  equals(e) {
    return this === e
      ? true
      : e instanceof Location3D
        ? this._x === e._x && this._y === e._y && this._z === e._z
        : false;
  }
  hashCode() {
    let e = this._x;
    e = 29 * e + this._y;
    e = 29 * e + this._z;
    return e;
  }
  toString() {
    return `_x:${this._x}yy:${this._y}_zz:${this._z}`;
  }
  isInDistance(location3D, t) {
    return Location3D.isInDistanceStatic(this._x, this._y, location3D._x, location3D._y, t);
  }
  static isInDistanceStatic(e, t, r, a, s) {
    let o = r - e;
    if (o < 0) {
      o = -o;
    }
    let d = a - t;
    if (d < 0) {
      d = -d;
    }
    return d > s || o > s ? false : o * o + d * d < s * s;
  }
};
