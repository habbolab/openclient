var AvatarModelGeometry = class {
  static {
    __name(this, "AvatarModelGeometry");
  }
  _avatarSet;
  _geometryTypes = new Map();
  _itemIdToBodyPartMap = new Map();
  _bodyPartOrderBefore = new Map();
  _bodyPartOrderAfter = new Map();
  _transformation;
  _camera = new Vector3D(0, 0, 10);
  _canvases = new Map();
  constructor(e) {
    this._transformation = new Matrix4x4();
    this._avatarSet = new AvatarSet(getFirstXmlChild(e, "avatarset"));
    let t = getFirstXmlChild(e, "camera");
    if (t != null) {
      this._camera.x = Number.parseFloat(getFirstXmlChild(t, "x")?.textContent ?? "0");
      this._camera.y = Number.parseFloat(getFirstXmlChild(t, "y")?.textContent ?? "0");
      this._camera.z = Number.parseFloat(getFirstXmlChild(t, "z")?.textContent ?? "10");
    }
    for (let r of getXmlChildren(e, "canvas")) {
      let a = getXmlAttribute(r, "scale");
      let s = new Map();
      for (let o of getXmlChildren(r, "geometry")) {
        let d = new AvatarCanvas(o, a);
        s.set(getXmlAttribute(o, "id"), d);
      }
      this._canvases.set(a, s);
    }
    for (let r of getXmlChildren(e, "type")) {
      let a = new Map();
      let s = new Map();
      for (let d of getXmlChildren(r, "bodypart")) {
        let c = new GeometryBodyPart(d);
        let f = getXmlAttribute(d, "id");
        a.set(f, c);
        let l = getXmlAttribute(d, "order-before");
        if (l !== "") {
          this._bodyPartOrderBefore.set(f, l);
        }
        let b = getXmlAttribute(d, "order-after");
        if (b !== "") {
          this._bodyPartOrderAfter.set(f, b);
        }
        for (let _ of c.getPartIds(null)) s.set(_, c);
      }
      let o = getXmlAttribute(r, "id");
      this._geometryTypes.set(o, a);
      this._itemIdToBodyPartMap.set(o, s);
    }
  }
  removeDynamicItems(e) {
    for (let t of this._geometryTypes.values()) for (let r of t.values()) r.removeDynamicParts(e);
  }
  getBodyPartIdsInAvatarSet(e) {
    return this._avatarSet.findAvatarSet(e)?.getBodyParts() ?? [];
  }
  isMainAvatarSet(e) {
    return this._avatarSet.findAvatarSet(e)?.isMain ?? false;
  }
  getCanvas(e, t) {
    return this._canvases.get(e)?.get(t) ?? null;
  }
  getBodyPartsOfType(e) {
    return this._geometryTypes.get(e) ?? new Map();
  }
  getBodyPart(e, t) {
    return this.getBodyPartsOfType(e).get(t) ?? null;
  }
  getBodyPartOfItem(e, t, r) {
    let s = this._itemIdToBodyPartMap.get(e)?.get(t);
    if (s != null) return s;
    for (let o of this.getBodyPartsOfType(e).values()) if (o.hasPart(t, r)) return o;
    return null;
  }
  getBodyPartsInAvatarSet(e, t) {
    let r = [];
    for (let a of this.getBodyPartIdsInAvatarSet(t)) {
      let s = e.get(a);
      if (s != null) {
        r.push(s);
      }
    }
    return r;
  }
  placeBodyPartBefore(e, t, r) {
    let a = e.indexOf(t);
    if (a === -1) return;
    e.splice(a, 1);
    let s = e.indexOf(r);
    if (s !== -1) {
      e.splice(s, 0, t);
    }
  }
  placeBodyPartAfter(e, t, r) {
    let a = e.indexOf(t);
    if (a === -1) return;
    e.splice(a, 1);
    let s = e.indexOf(r);
    if (s !== -1) {
      e.splice(s + 1, 0, t);
    }
  }
  getBodyPartsAtAngle(e, t, r) {
    if (r == null) return [];
    let a = this.getBodyPartsOfType(r);
    let s = this.getBodyPartsInAvatarSet(a, e);
    let o = [];
    let d = [];
    this._transformation = Matrix4x4.getYRotationMatrix(t);
    for (let c of s) {
      c.applyTransform(this._transformation);
      o.push([c.getDistance(this._camera), c]);
    }
    o.sort((c, f) => c[0] - f[0]);
    for (let [, c] of o) d.push(c.id);
    for (let [c, f] of this._bodyPartOrderBefore.entries()) this.placeBodyPartBefore(d, c, f);
    for (let [c, f] of this._bodyPartOrderAfter.entries()) this.placeBodyPartAfter(d, c, f);
    return d;
  }
  getParts(e, t, r, a, s) {
    let o = this.getBodyPart(e, t);
    return o == null
      ? []
      : ((this._transformation = Matrix4x4.getYRotationMatrix(r)),
        o.getParts(this._transformation, this._camera, a, s));
  }
};
