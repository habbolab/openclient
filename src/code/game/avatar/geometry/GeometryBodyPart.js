var GeometryBodyPart = class extends Node3D {
  static {
    __name(this, "GeometryBodyPart");
  }
  _id;
  _parts = new Map();
  _radius;
  _dynamicParts = new WeakMap();
  constructor(e) {
    super(getXmlFloatAttribute(e, "x"), getXmlFloatAttribute(e, "y"), getXmlFloatAttribute(e, "z"));
    this._radius = getXmlFloatAttribute(e, "radius");
    this._id = getXmlAttribute(e, "id");
    for (let t of getXmlDescendants(e, "item")) {
      let r = new GeometryItem(t);
      this._parts.set(getXmlAttribute(t, "id"), r);
    }
  }
  getDynamicParts(e) {
    return e == null ? [] : Array.from(this._dynamicParts.get(e)?.values() ?? []);
  }
  getPartIds(e) {
    let t = Array.from(this._parts.values()).map((r) => r.id);
    if (e != null) {
      t.push(...Array.from(this._dynamicParts.get(e)?.values() ?? []).map((r) => r.id));
    }
    return t;
  }
  removeDynamicParts(e) {
    if (e != null) {
      this._dynamicParts.delete(e);
    }
    return true;
  }
  addPart(e, t) {
    if (t == null) return false;
    let r = getXmlAttribute(e, "id");
    if (this.hasPart(r, t)) return false;
    let a = this._dynamicParts.get(t);
    if (a == null) {
      a = new Map();
      this._dynamicParts.set(t, a);
    }
    a.set(r, new GeometryItem(e, true));
    return true;
  }
  hasPart(e, t) {
    return this._parts.has(e) ? true : t == null ? false : (this._dynamicParts.get(t)?.has(e) ?? false);
  }
  getParts(e, t, r, a) {
    let s = [];
    for (let o of this._parts.values()) {
      o.applyTransform(e);
      s.push([o.getDistance(t), o]);
    }
    for (let o of this.getDynamicParts(a)) {
      o.applyTransform(e);
      s.push([o.getDistance(t), o]);
    }
    s.sort((o, d) => o[0] - d[0]);
    return s.map(([, o]) => o.id);
  }
  getDistance(e) {
    let t = Math.abs(e.z - this.transformedLocation.z - this._radius);
    let r = Math.abs(e.z - this.transformedLocation.z + this._radius);
    return Math.min(t, r);
  }
  get id() {
    return this._id;
  }
  get radius() {
    return this._radius;
  }
};
