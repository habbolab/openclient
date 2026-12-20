var Location3D = class Location3D {
  constructor(x, y, z) {
    this._x = x;
    this._y = y;
    this._z = z;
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
  changeLocation(x, y, z) {
    this._x = x;
    this._y = y;
    this._z = z;
  }
  change2DLocation(x, y) {
    this._x = x;
    this._y = y;
  }
  changeLocationToLocation(location3D) {
    this._x = location3D._x;
    this._y = location3D._y;
    this._z = location3D._z;
  }
  distanceTo(location3D) {
    let deltaX = location3D._x - this._x;
    let deltaY = location3D._y - this._y;
    let deltaZ = location3D._z - this._z;
    return Math.abs(deltaX) + Math.abs(deltaY) + Math.abs(deltaZ);
  }
  directionTo(location3D) {
    if (location3D._x === this._x && location3D._y === this._y) return null;
    let deltaX = location3D._x - this._x;
    let deltaY = location3D._y - this._y;
    let angleFromComponents = Direction360.getAngleFromComponents(deltaX, deltaY);
    return Direction360.direction360ValueToDirection8(angleFromComponents);
  }
  equals(other) {
    return this === other
      ? true
      : other instanceof Location3D
        ? this._x === other._x && this._y === other._y && this._z === other._z
        : false;
  }
  hashCode() {
    let hash = this._x;
    hash = 29 * hash + this._y;
    hash = 29 * hash + this._z;
    return hash;
  }
  toString() {
    return `_x:${this._x}yy:${this._y}_zz:${this._z}`;
  }
  isInDistance(location3D, distance) {
    return Location3D.isInDistanceStatic(this._x, this._y, location3D._x, location3D._y, distance);
  }
  static isInDistanceStatic(fromX, fromY, toX, toY, distance) {
    let absDeltaX = toX - fromX;
    if (absDeltaX < 0) {
      absDeltaX = -absDeltaX;
    }
    let absDeltaY = toY - fromY;
    if (absDeltaY < 0) {
      absDeltaY = -absDeltaY;
    }
    return absDeltaY > distance || absDeltaX > distance
      ? false
      : absDeltaX * absDeltaX + absDeltaY * absDeltaY < distance * distance;
  }
};
