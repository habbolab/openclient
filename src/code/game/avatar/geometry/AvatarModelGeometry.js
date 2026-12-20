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
  constructor(xml) {
    this._transformation = new Matrix4x4();
    this._avatarSet = new AvatarSet(getFirstXmlChild(xml, "avatarset"));
    let firstXmlChild = getFirstXmlChild(xml, "camera");
    if (firstXmlChild != null) {
      this._camera.x = Number.parseFloat(getFirstXmlChild(firstXmlChild, "x")?.textContent ?? "0");
      this._camera.y = Number.parseFloat(getFirstXmlChild(firstXmlChild, "y")?.textContent ?? "0");
      this._camera.z = Number.parseFloat(getFirstXmlChild(firstXmlChild, "z")?.textContent ?? "10");
    }
    for (let r of getXmlChildren(xml, "canvas")) {
      let xmlAttribute = getXmlAttribute(r, "scale");
      let map = new Map();
      for (let geometryElement of getXmlChildren(r, "geometry")) {
        let avatarCanvas = new AvatarCanvas(geometryElement, xmlAttribute);
        map.set(getXmlAttribute(geometryElement, "id"), avatarCanvas);
      }
      this._canvases.set(xmlAttribute, map);
    }
    for (let r of getXmlChildren(xml, "type")) {
      let map = new Map();
      let map2 = new Map();
      for (let bodyPartElement of getXmlChildren(r, "bodypart")) {
        let geometryBodyPart = new GeometryBodyPart(bodyPartElement);
        let xmlAttribute = getXmlAttribute(bodyPartElement, "id");
        map.set(xmlAttribute, geometryBodyPart);
        let xmlAttribute2 = getXmlAttribute(bodyPartElement, "order-before");
        if (xmlAttribute2 !== "") {
          this._bodyPartOrderBefore.set(xmlAttribute, xmlAttribute2);
        }
        let xmlAttribute3 = getXmlAttribute(bodyPartElement, "order-after");
        if (xmlAttribute3 !== "") {
          this._bodyPartOrderAfter.set(xmlAttribute, xmlAttribute3);
        }
        for (let partId of geometryBodyPart.getPartIds(null)) map2.set(partId, geometryBodyPart);
      }
      let xmlAttribute = getXmlAttribute(r, "id");
      this._geometryTypes.set(xmlAttribute, map);
      this._itemIdToBodyPartMap.set(xmlAttribute, map2);
    }
  }
  removeDynamicItems(e) {
    for (let t of this._geometryTypes.values()) for (let r of t.values()) r.removeDynamicParts(e);
  }
  getBodyPartIdsInAvatarSet(avatarSetId) {
    return this._avatarSet.findAvatarSet(avatarSetId)?.getBodyParts() ?? [];
  }
  isMainAvatarSet(avatarSetId) {
    return this._avatarSet.findAvatarSet(avatarSetId)?.isMain ?? false;
  }
  getCanvas(scale, geometryId) {
    return this._canvases.get(scale)?.get(geometryId) ?? null;
  }
  getBodyPartsOfType(geometryType) {
    return this._geometryTypes.get(geometryType) ?? new Map();
  }
  getBodyPart(geometryType, bodyPartId) {
    return this.getBodyPartsOfType(geometryType).get(bodyPartId) ?? null;
  }
  getBodyPartOfItem(geometryType, itemId, r) {
    let bodyPart = this._itemIdToBodyPartMap.get(geometryType)?.get(itemId);
    if (bodyPart != null) return bodyPart;
    for (let candidate of this.getBodyPartsOfType(geometryType).values())
      if (candidate.hasPart(itemId, r)) return candidate;
    return null;
  }
  getBodyPartsInAvatarSet(bodyPartsById, avatarSetId) {
    let bodyParts = [];
    for (let bodyPartId of this.getBodyPartIdsInAvatarSet(avatarSetId)) {
      let bodyPart = bodyPartsById.get(bodyPartId);
      if (bodyPart != null) {
        bodyParts.push(bodyPart);
      }
    }
    return bodyParts;
  }
  placeBodyPartBefore(bodyPartIds, bodyPartId, targetId) {
    let index = bodyPartIds.indexOf(bodyPartId);
    if (index === -1) return;
    bodyPartIds.splice(index, 1);
    let index2 = bodyPartIds.indexOf(targetId);
    if (index2 !== -1) {
      bodyPartIds.splice(index2, 0, bodyPartId);
    }
  }
  placeBodyPartAfter(bodyPartIds, bodyPartId, targetId) {
    let index = bodyPartIds.indexOf(bodyPartId);
    if (index === -1) return;
    bodyPartIds.splice(index, 1);
    let index2 = bodyPartIds.indexOf(targetId);
    if (index2 !== -1) {
      bodyPartIds.splice(index2 + 1, 0, bodyPartId);
    }
  }
  getBodyPartsAtAngle(avatarSetId, angle, geometryType) {
    if (geometryType == null) return [];
    let bodyPartsOfType = this.getBodyPartsOfType(geometryType);
    let bodyPartsInAvatarSet = this.getBodyPartsInAvatarSet(bodyPartsOfType, avatarSetId);
    let partDistances = [];
    let bodyPartIds = [];
    this._transformation = Matrix4x4.getYRotationMatrix(angle);
    for (let c of bodyPartsInAvatarSet) {
      c.applyTransform(this._transformation);
      partDistances.push([c.getDistance(this._camera), c]);
    }
    partDistances.sort((left, right) => left[0] - right[0]);
    for (let [, c] of partDistances) bodyPartIds.push(c.id);
    for (let [c, f] of this._bodyPartOrderBefore.entries()) this.placeBodyPartBefore(bodyPartIds, c, f);
    for (let [c, f] of this._bodyPartOrderAfter.entries()) this.placeBodyPartAfter(bodyPartIds, c, f);
    return bodyPartIds;
  }
  getParts(geometryType, bodyPartId, angle, a, s) {
    let bodyPart = this.getBodyPart(geometryType, bodyPartId);
    return bodyPart == null
      ? []
      : ((this._transformation = Matrix4x4.getYRotationMatrix(angle)),
        bodyPart.getParts(this._transformation, this._camera, a, s));
  }
};
