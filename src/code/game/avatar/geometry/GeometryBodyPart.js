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
  getDynamicParts(avatarImage) {
    return avatarImage == null ? [] : Array.from(this._dynamicParts.get(avatarImage)?.values() ?? []);
  }
  getPartIds(avatarImage) {
    let ids = Array.from(this._parts.values()).map((part) => part.id);
    if (avatarImage != null) {
      ids.push(...Array.from(this._dynamicParts.get(avatarImage)?.values() ?? []).map((part) => part.id));
    }
    return ids;
  }
  removeDynamicParts(avatarImage) {
    if (avatarImage != null) {
      this._dynamicParts.delete(avatarImage);
    }
    return true;
  }
  addPart(element, avatarImage) {
    if (avatarImage == null) return false;
    let xmlAttribute = getXmlAttribute(element, "id");
    if (this.hasPart(xmlAttribute, avatarImage)) return false;
    let dynamicParts = this._dynamicParts.get(avatarImage);
    if (dynamicParts == null) {
      dynamicParts = new Map();
      this._dynamicParts.set(avatarImage, dynamicParts);
    }
    dynamicParts.set(xmlAttribute, new GeometryItem(element, true));
    return true;
  }
  hasPart(partId, avatarImage) {
    return this._parts.has(partId)
      ? true
      : avatarImage == null
        ? false
        : (this._dynamicParts.get(avatarImage)?.has(partId) ?? false);
  }
  getParts(matrix4x4, vector3D, activeParts, avatarImage) {
    let partDistances = [];
    for (let part of this._parts.values()) {
      part.applyTransform(matrix4x4);
      partDistances.push([part.getDistance(vector3D), part]);
    }
    for (let dynamicPart of this.getDynamicParts(avatarImage)) {
      dynamicPart.applyTransform(matrix4x4);
      partDistances.push([dynamicPart.getDistance(vector3D), dynamicPart]);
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
