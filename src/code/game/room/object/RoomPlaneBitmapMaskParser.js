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
      let vector3d = new Vector3d(
        Number(String(l.attribute("x"))),
        Number(String(l.attribute("y"))),
        Number(String(l.attribute("z"))),
      );
      this._masks.add(o, new RoomPlaneBitmapMaskData(d, vector3d, c));
    }
    return true;
  }
  reset() {
    if (this._masks != null) {
      for (let i = 0; i < this._masks.length; i++) this._masks.getWithIndex(i)?.dispose();
      this._masks.reset();
    }
  }
  addMask(e, t, vector3d, a) {
    if (this._masks == null || e == null || e === "" || t == null || t === "" || vector3d == null) return false;
    let roomPlaneBitmapMaskData = new RoomPlaneBitmapMaskData(t, vector3d, a);
    this._masks.remove(e)?.dispose();
    this._masks.add(e, roomPlaneBitmapMaskData);
    return true;
  }
  removeMask(e) {
    let t = this._masks?.remove(e) ?? null;
    return t != null ? (t.dispose(), true) : false;
  }
  getXML() {
    let xmlElement = createXmlElement("planeMasks");
    for (let i = 0; i < this.maskCount; i++) {
      let maskType = this.getMaskType(i);
      let maskCategory = this.getMaskCategory(i);
      let maskLocation = this.getMaskLocation(i);
      if (maskType == null || maskCategory == null || maskLocation == null) continue;
      let xmlElement2 = createXmlElement("planeMask", { id: i, type: maskType, category: maskCategory });
      xmlElement2.appendChildElement("location", { x: maskLocation.x, y: maskLocation.y, z: maskLocation.z });
      xmlElement.appendChild(xmlElement2);
    }
    return xmlElement;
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
