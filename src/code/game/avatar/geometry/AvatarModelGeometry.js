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
    let firstXmlChild = getFirstXmlChild(e, "camera");
    if (firstXmlChild != null) {
      this._camera.x = Number.parseFloat(getFirstXmlChild(firstXmlChild, "x")?.textContent ?? "0");
      this._camera.y = Number.parseFloat(getFirstXmlChild(firstXmlChild, "y")?.textContent ?? "0");
      this._camera.z = Number.parseFloat(getFirstXmlChild(firstXmlChild, "z")?.textContent ?? "10");
    }
    for (let r of getXmlChildren(e, "canvas")) {
      let xmlAttribute = getXmlAttribute(r, "scale");
      let map = new Map();
      for (let o of getXmlChildren(r, "geometry")) {
        let avatarCanvas = new AvatarCanvas(o, xmlAttribute);
        map.set(getXmlAttribute(o, "id"), avatarCanvas);
      }
      this._canvases.set(xmlAttribute, map);
    }
    for (let r of getXmlChildren(e, "type")) {
      let map = new Map();
      let map2 = new Map();
      for (let d of getXmlChildren(r, "bodypart")) {
        let geometryBodyPart = new GeometryBodyPart(d);
        let xmlAttribute = getXmlAttribute(d, "id");
        map.set(xmlAttribute, geometryBodyPart);
        let xmlAttribute2 = getXmlAttribute(d, "order-before");
        if (xmlAttribute2 !== "") {
          this._bodyPartOrderBefore.set(xmlAttribute, xmlAttribute2);
        }
        let xmlAttribute3 = getXmlAttribute(d, "order-after");
        if (xmlAttribute3 !== "") {
          this._bodyPartOrderAfter.set(xmlAttribute, xmlAttribute3);
        }
        for (let _ of geometryBodyPart.getPartIds(null)) map2.set(_, geometryBodyPart);
      }
      let xmlAttribute = getXmlAttribute(r, "id");
      this._geometryTypes.set(xmlAttribute, map);
      this._itemIdToBodyPartMap.set(xmlAttribute, map2);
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
    let index = e.indexOf(t);
    if (index === -1) return;
    e.splice(index, 1);
    let index2 = e.indexOf(r);
    if (index2 !== -1) {
      e.splice(index2, 0, t);
    }
  }
  placeBodyPartAfter(e, t, r) {
    let index = e.indexOf(t);
    if (index === -1) return;
    e.splice(index, 1);
    let index2 = e.indexOf(r);
    if (index2 !== -1) {
      e.splice(index2 + 1, 0, t);
    }
  }
  getBodyPartsAtAngle(e, t, r) {
    if (r == null) return [];
    let bodyPartsOfType = this.getBodyPartsOfType(r);
    let bodyPartsInAvatarSet = this.getBodyPartsInAvatarSet(bodyPartsOfType, e);
    let o = [];
    let d = [];
    this._transformation = Matrix4x4.getYRotationMatrix(t);
    for (let c of bodyPartsInAvatarSet) {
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
    let bodyPart = this.getBodyPart(e, t);
    return bodyPart == null
      ? []
      : ((this._transformation = Matrix4x4.getYRotationMatrix(r)),
        bodyPart.getParts(this._transformation, this._camera, a, s));
  }
};
