var GeometryBodyPart = class extends Node3D {
  static {
    __name(this, "GeometryBodyPart");
  }
  _id;
  _parts = new Map();
  _radius;
  _dynamicParts = new WeakMap();
  constructor(xml) {
    super(getXmlFloatAttribute(xml, "x"), getXmlFloatAttribute(xml, "y"), getXmlFloatAttribute(xml, "z"));
    this._radius = getXmlFloatAttribute(xml, "radius");
    this._id = getXmlAttribute(xml, "id");
    for (let itemElement of getXmlDescendants(xml, "item")) {
      let geometryItem = new GeometryItem(itemElement);
      this._parts.set(getXmlAttribute(itemElement, "id"), geometryItem);
    }
  }
  getDynamicParts(e) {
    return e == null ? [] : Array.from(this._dynamicParts.get(e)?.values() ?? []);
  }
  getPartIds(e) {
    let ids = Array.from(this._parts.values()).map((part) => part.id);
    if (e != null) {
      ids.push(...Array.from(this._dynamicParts.get(e)?.values() ?? []).map((part) => part.id));
    }
    return ids;
  }
  removeDynamicParts(e) {
    if (e != null) {
      this._dynamicParts.delete(e);
    }
    return true;
  }
  addPart(element, t) {
    if (t == null) return false;
    let xmlAttribute = getXmlAttribute(element, "id");
    if (this.hasPart(xmlAttribute, t)) return false;
    let dynamicParts = this._dynamicParts.get(t);
    if (dynamicParts == null) {
      dynamicParts = new Map();
      this._dynamicParts.set(t, dynamicParts);
    }
    dynamicParts.set(xmlAttribute, new GeometryItem(element, true));
    return true;
  }
  hasPart(partId, t) {
    return this._parts.has(partId) ? true : t == null ? false : (this._dynamicParts.get(t)?.has(partId) ?? false);
  }
  getParts(matrix4x4, vector3D, r, a) {
    let partDistances = [];
    for (let o of this._parts.values()) {
      o.applyTransform(matrix4x4);
      partDistances.push([o.getDistance(vector3D), o]);
    }
    for (let o of this.getDynamicParts(a)) {
      o.applyTransform(matrix4x4);
      partDistances.push([o.getDistance(vector3D), o]);
    }
    partDistances.sort((left, right) => left[0] - right[0]);
    return partDistances.map(([, part]) => part.id);
  }
  getDistance(vector3D) {
    let nearDistance = Math.abs(vector3D.z - this.transformedLocation.z - this._radius);
    let farDistance = Math.abs(vector3D.z - this.transformedLocation.z + this._radius);
    return Math.min(nearDistance, farDistance);
  }
  get id() {
    return this._id;
  }
  get radius() {
    return this._radius;
  }
};
