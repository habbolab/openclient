var Vector3D = class Vector3D {
  constructor(e = 0, t = 0, r = 0) {
    this._x = e;
    this._y = t;
    this._z = r;
  }
  static {
    __name(this, "Vector3D");
  }
  dot(vector3D) {
    return this._x * vector3D.x + this._y * vector3D.y + this._z * vector3D.z;
  }
  cross(vector3D) {
    return new Vector3D(
      this._y * vector3D.z - this._z * vector3D.y,
      this._z * vector3D.x - this._x * vector3D.z,
      this._x * vector3D.y - this._y * vector3D.x,
    );
  }
  subtract(vector3D) {
    this._x -= vector3D.x;
    this._y -= vector3D.y;
    this._z -= vector3D.z;
  }
  add(vector3D) {
    this._x += vector3D.x;
    this._y += vector3D.y;
    this._z += vector3D.z;
  }
  normalize() {
    let magnitude = this.length();
    if (magnitude === 0) return;
    let inverseLength = 1 / magnitude;
    this._x *= inverseLength;
    this._y *= inverseLength;
    this._z *= inverseLength;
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
  set x(value) {
    this._x = value;
  }
  get y() {
    return this._y;
  }
  set y(value) {
    this._y = value;
  }
  get z() {
    return this._z;
  }
  set z(value) {
    this._z = value;
  }
};
