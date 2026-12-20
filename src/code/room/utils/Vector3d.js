var Vector3d = class Vector3d {
  static {
    __name(this, "Vector3d");
  }
  _x;
  _y;
  _z;
  _length = Number.NaN;
  constructor(e = 0, t = 0, r = 0) {
    this._x = e;
    this._y = t;
    this._z = r;
  }
  get x() {
    return this._x;
  }
  set x(e) {
    this._x = e;
    this._length = Number.NaN;
  }
  get y() {
    return this._y;
  }
  set y(e) {
    this._y = e;
    this._length = Number.NaN;
  }
  get z() {
    return this._z;
  }
  set z(e) {
    this._z = e;
    this._length = Number.NaN;
  }
  get length() {
    if (Number.isNaN(this._length)) {
      this._length = Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z);
    }
    return this._length;
  }
  negate() {
    this._x = -this._x;
    this._y = -this._y;
    this._z = -this._z;
  }
  add(vector3d) {
    if (vector3d != null) {
      this._x += vector3d.x;
      this._y += vector3d.y;
      this._z += vector3d.z;
      this._length = Number.NaN;
    }
  }
  sub(vector3d) {
    if (vector3d != null) {
      this._x -= vector3d.x;
      this._y -= vector3d.y;
      this._z -= vector3d.z;
      this._length = Number.NaN;
    }
  }
  mul(e) {
    this._x *= e;
    this._y *= e;
    this._z *= e;
    this._length = Number.NaN;
  }
  div(e) {
    if (e !== 0) {
      this._x /= e;
      this._y /= e;
      this._z /= e;
      this._length = Number.NaN;
    }
  }
  assign(vector3d) {
    if (vector3d != null) {
      this._x = vector3d.x;
      this._y = vector3d.y;
      this._z = vector3d.z;
      this._length = Number.NaN;
    }
  }
  static sum(e, t) {
    return e == null || t == null ? null : new Vector3d(e.x + t.x, e.y + t.y, e.z + t.z);
  }
  static dif(e, t) {
    return e == null || t == null ? null : new Vector3d(e.x - t.x, e.y - t.y, e.z - t.z);
  }
  static product(vector3d, t) {
    return vector3d == null ? null : new Vector3d(vector3d.x * t, vector3d.y * t, vector3d.z * t);
  }
  static dotProduct(e, t) {
    return e == null || t == null ? 0 : e.x * t.x + e.y * t.y + e.z * t.z;
  }
  static crossProduct(e, t) {
    return e == null || t == null
      ? null
      : new Vector3d(e.y * t.z - e.z * t.y, e.z * t.x - e.x * t.z, e.x * t.y - e.y * t.x);
  }
  static scalarProjection(e, t) {
    if (e == null || t == null) return -1;
    let length = t.length;
    return length > 0 ? (e.x * t.x + e.y * t.y + e.z * t.z) / length : -1;
  }
  static cosAngle(e, t) {
    if (e == null || t == null) return 0;
    let r = e.length * t.length;
    return r === 0 ? 0 : Vector3d.dotProduct(e, t) / r;
  }
  static isEqual(e, t) {
    return e != null && t != null && e.x === t.x && e.y === t.y && e.z === t.z;
  }
  toString() {
    return `(${[this._x, this._y, this._z].join(",")})`;
  }
};
