var Node3D = class {
  static {
    __name(this, "Node3D");
  }
  _location;
  _transformedLocation = new Vector3D();
  _needsTransformation = false;
  constructor(x, y, z) {
    this._location = new Vector3D(x, y, z);
    if (x !== 0 || y !== 0 || z !== 0) {
      this._needsTransformation = true;
    }
  }
  get location() {
    return this._location;
  }
  get transformedLocation() {
    return this._transformedLocation;
  }
  applyTransform(matrix4x4) {
    if (this._needsTransformation) {
      this._transformedLocation = matrix4x4.vectorMultiplication(this._location);
    }
  }
};
