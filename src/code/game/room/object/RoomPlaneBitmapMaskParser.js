var RoomPlaneBitmapMaskParser = class {
  static {
    __name(this, "RoomPlaneBitmapMaskParser");
  }
  _masks;
  constructor() {
    this._masks = new HabboMap();
  }
  get maskCount() {
    return this._masks?.length ?? 0;
  }
  dispose() {
    if (this._masks != null) {
      this.reset();
      this._masks.dispose();
      this._masks = null;
    }
  }
  initialize(e) {
    if (e == null || this._masks == null) return false;
    this._masks.reset();
    let t = ["id", "type", "category"];
    let r = ["x", "y", "z"];
    let a = e.child("planeMask").toArray();
    for (let s of a) {
      if (typeof s == "string") continue;
      if (!XMLValidator.checkRequiredAttributes(s, t)) return false;
      let o = String(s.attribute("id"));
      let d = String(s.attribute("type"));
      let c = String(s.attribute("category"));
      let f = s.child("location").toArray();
      if (f.length !== 1) return false;
      let l = f[0];
      if (typeof l == "string" || !XMLValidator.checkRequiredAttributes(l, r)) return false;
      let b = new Vector3d(
        Number(String(l.attribute("x"))),
        Number(String(l.attribute("y"))),
        Number(String(l.attribute("z"))),
      );
      this._masks.add(o, new RoomPlaneBitmapMaskData(d, b, c));
    }
    return true;
  }
  reset() {
    if (this._masks != null) {
      for (let e = 0; e < this._masks.length; e++) this._masks.getWithIndex(e)?.dispose();
      this._masks.reset();
    }
  }
  addMask(e, t, r, a) {
    if (this._masks == null || e == null || e === "" || t == null || t === "" || r == null) return false;
    let s = new RoomPlaneBitmapMaskData(t, r, a);
    this._masks.remove(e)?.dispose();
    this._masks.add(e, s);
    return true;
  }
  removeMask(e) {
    let t = this._masks?.remove(e) ?? null;
    return t != null ? (t.dispose(), true) : false;
  }
  getXML() {
    let e = createXmlElement("planeMasks");
    for (let t = 0; t < this.maskCount; t++) {
      let r = this.getMaskType(t);
      let a = this.getMaskCategory(t);
      let s = this.getMaskLocation(t);
      if (r == null || a == null || s == null) continue;
      let o = createXmlElement("planeMask", { id: t, type: r, category: a });
      o.appendChildElement("location", { x: s.x, y: s.y, z: s.z });
      e.appendChild(o);
    }
    return e;
  }
  getMaskLocation(e) {
    return e < 0 || e >= this.maskCount ? null : (this._masks?.getWithIndex(e)?.loc ?? null);
  }
  getMaskType(e) {
    return e < 0 || e >= this.maskCount ? null : (this._masks?.getWithIndex(e)?.type ?? null);
  }
  getMaskCategory(e) {
    return e < 0 || e >= this.maskCount ? null : (this._masks?.getWithIndex(e)?.category ?? null);
  }
};
