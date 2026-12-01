var Vector3D = class Vector3D {
  constructor(e = 0, t = 0, r = 0) {
    this._x = e;
    this._y = t;
    this._z = r;
  }
  static {
    __name(this, "Vector3D");
  }
  dot(e) {
    return this._x * e.x + this._y * e.y + this._z * e.z;
  }
  cross(e) {
    return new Vector3D(this._y * e.z - this._z * e.y, this._z * e.x - this._x * e.z, this._x * e.y - this._y * e.x);
  }
  subtract(e) {
    this._x -= e.x;
    this._y -= e.y;
    this._z -= e.z;
  }
  add(e) {
    this._x += e.x;
    this._y += e.y;
    this._z += e.z;
  }
  normalize() {
    let e = this.length();
    if (e === 0) return;
    let t = 1 / e;
    this._x *= t;
    this._y *= t;
    this._z *= t;
  }
  length() {
    return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z);
  }
  static dot(e, t) {
    return e.x * t.x + e.y * t.y + e.z * t.z;
  }
  static cross(e, t) {
    return new Vector3D(e.y * t.z - e.z * t.y, e.z * t.x - e.x * t.z, e.x * t.y - e.y * t.x);
  }
  static subtract(e, t) {
    return new Vector3D(e.x - t.x, e.y - t.y, e.z - t.z);
  }
  toString() {
    return `Vector3D: (${this._x},${this._y},${this._z})`;
  }
  get x() {
    return this._x;
  }
  set x(e) {
    this._x = e;
  }
  get y() {
    return this._y;
  }
  set y(e) {
    this._y = e;
  }
  get z() {
    return this._z;
  }
  set z(e) {
    this._z = e;
  }
};
