var GeometryItem = class extends Node3D {
  static {
    __name(this, "GeometryItem");
  }
  _id;
  _radius;
  _normal;
  _isDoubleSided = false;
  _isDynamic = false;
  constructor(xml, isDynamic = false) {
    super(getXmlFloatAttribute(xml, "x"), getXmlFloatAttribute(xml, "y"), getXmlFloatAttribute(xml, "z"));
    this._id = getXmlAttribute(xml, "id");
    this._radius = getXmlFloatAttribute(xml, "radius");
    this._normal = new Vector3D(
      getXmlFloatAttribute(xml, "nx"),
      getXmlFloatAttribute(xml, "ny"),
      getXmlFloatAttribute(xml, "nz"),
    );
    this._isDoubleSided = getXmlBooleanAttribute(xml, "double");
    this._isDynamic = isDynamic;
  }
  getDistance(vector3D) {
    let nearDistance = Math.abs(vector3D.z - this.transformedLocation.z - this._radius);
    let farDistance = Math.abs(vector3D.z - this.transformedLocation.z + this._radius);
    return Math.min(nearDistance, farDistance);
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
