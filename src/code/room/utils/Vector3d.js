var Vector3d = class Vector3d {
  static {
    __name(this, "Vector3d");
  }
  _x;
  _y;
  _z;
  _length = Number.NaN;
  constructor(x = 0, y = 0, z = 0) {
    this._x = x;
    this._y = y;
    this._z = z;
  }
  get x() {
    return this._x;
  }
  set x(value) {
    this._x = value;
    this._length = Number.NaN;
  }
  get y() {
    return this._y;
  }
  set y(value) {
    this._y = value;
    this._length = Number.NaN;
  }
  get z() {
    return this._z;
  }
  set z(value) {
    this._z = value;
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
  mul(factor) {
    this._x *= factor;
    this._y *= factor;
    this._z *= factor;
    this._length = Number.NaN;
  }
  div(divisor) {
    if (divisor !== 0) {
      this._x /= divisor;
      this._y /= divisor;
      this._z /= divisor;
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
  static sum(vectorA, vectorB) {
    return vectorA == null || vectorB == null
      ? null
      : new Vector3d(vectorA.x + vectorB.x, vectorA.y + vectorB.y, vectorA.z + vectorB.z);
  }
  static dif(vectorA, vectorB) {
    return vectorA == null || vectorB == null
      ? null
      : new Vector3d(vectorA.x - vectorB.x, vectorA.y - vectorB.y, vectorA.z - vectorB.z);
  }
  static product(vector3d, factor) {
    return vector3d == null ? null : new Vector3d(vector3d.x * factor, vector3d.y * factor, vector3d.z * factor);
  }
  static dotProduct(vectorA, vectorB) {
    return vectorA == null || vectorB == null
      ? 0
      : vectorA.x * vectorB.x + vectorA.y * vectorB.y + vectorA.z * vectorB.z;
  }
  static crossProduct(vectorA, vectorB) {
    return vectorA == null || vectorB == null
      ? null
      : new Vector3d(
          vectorA.y * vectorB.z - vectorA.z * vectorB.y,
          vectorA.z * vectorB.x - vectorA.x * vectorB.z,
          vectorA.x * vectorB.y - vectorA.y * vectorB.x,
        );
  }
  static scalarProjection(vectorA, vectorB) {
    if (vectorA == null || vectorB == null) return -1;
    let length = vectorB.length;
    return length > 0 ? (vectorA.x * vectorB.x + vectorA.y * vectorB.y + vectorA.z * vectorB.z) / length : -1;
  }
  static cosAngle(vectorA, vectorB) {
    if (vectorA == null || vectorB == null) return 0;
    let lengthProduct = vectorA.length * vectorB.length;
    return lengthProduct === 0 ? 0 : Vector3d.dotProduct(vectorA, vectorB) / lengthProduct;
  }
  static isEqual(vectorA, vectorB) {
    return (
      vectorA != null &&
      vectorB != null &&
      vectorA.x === vectorB.x &&
      vectorA.y === vectorB.y &&
      vectorA.z === vectorB.z
    );
  }
  toString() {
    return `(${[this._x, this._y, this._z].join(",")})`;
  }
};
