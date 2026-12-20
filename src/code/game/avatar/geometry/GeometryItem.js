var GeometryItem = class extends Node3D {
  static {
    __name(this, "GeometryItem");
  }
  _id;
  _radius;
  _normal;
  _isDoubleSided = false;
  _isDynamic = false;
  constructor(e, isDynamic = false) {
    super(getXmlFloatAttribute(e, "x"), getXmlFloatAttribute(e, "y"), getXmlFloatAttribute(e, "z"));
    this._id = getXmlAttribute(e, "id");
    this._radius = getXmlFloatAttribute(e, "radius");
    this._normal = new Vector3D(
      getXmlFloatAttribute(e, "nx"),
      getXmlFloatAttribute(e, "ny"),
      getXmlFloatAttribute(e, "nz"),
    );
    this._isDoubleSided = getXmlBooleanAttribute(e, "double");
    this._isDynamic = isDynamic;
  }
  getDistance(vector3D) {
    let t = Math.abs(vector3D.z - this.transformedLocation.z - this._radius);
    let r = Math.abs(vector3D.z - this.transformedLocation.z + this._radius);
    return Math.min(t, r);
  }
  get id() {
    return this._id;
  }
  get normal() {
    return this._normal;
  }
  get isDoubleSided() {
    return this._isDoubleSided;
  }
  get isDynamic() {
    return this._isDynamic;
  }
  toString() {
    return `${this._id}: ${this.location} - ${this.transformedLocation}`;
  }
};
