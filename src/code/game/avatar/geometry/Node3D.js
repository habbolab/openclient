var Node3D = class {
  static {
    __name(this, "Node3D");
  }
  _location;
  _transformedLocation = new Vector3D();
  _needsTransformation = false;
  constructor(e, t, r) {
    this._location = new Vector3D(e, t, r);
    if (e !== 0 || t !== 0 || r !== 0) {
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
