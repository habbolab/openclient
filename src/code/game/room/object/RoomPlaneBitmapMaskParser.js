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
  initialize(xml) {
    if (xml == null || this._masks == null) return false;
    this._masks.reset();
    let maskAttributes = ["id", "type", "category"];
    let locationAttributes = ["x", "y", "z"];
    let maskElements = xml.child("planeMask").toArray();
    for (let maskElement of maskElements) {
      if (typeof maskElement == "string") continue;
      if (!XMLValidator.checkRequiredAttributes(maskElement, maskAttributes)) return false;
      let id = String(maskElement.attribute("id"));
      let type = String(maskElement.attribute("type"));
      let category = String(maskElement.attribute("category"));
      let locations = maskElement.child("location").toArray();
      if (locations.length !== 1) return false;
      let location = locations[0];
      if (typeof location == "string" || !XMLValidator.checkRequiredAttributes(location, locationAttributes))
        return false;
      let vector3d = new Vector3d(
        Number(String(location.attribute("x"))),
        Number(String(location.attribute("y"))),
        Number(String(location.attribute("z"))),
      );
      this._masks.add(id, new RoomPlaneBitmapMaskData(type, vector3d, category));
    }
    return true;
  }
  reset() {
    if (this._masks != null) {
      for (let i = 0; i < this._masks.length; i++) this._masks.getWithIndex(i)?.dispose();
      this._masks.reset();
    }
  }
  addMask(id, type, vector3d, category) {
    if (this._masks == null || id == null || id === "" || type == null || type === "" || vector3d == null) return false;
    let roomPlaneBitmapMaskData = new RoomPlaneBitmapMaskData(type, vector3d, category);
    this._masks.remove(id)?.dispose();
    this._masks.add(id, roomPlaneBitmapMaskData);
    return true;
  }
  removeMask(id) {
    let mask = this._masks?.remove(id) ?? null;
    return mask != null ? (mask.dispose(), true) : false;
  }
  getXML() {
    let xmlElement = createXmlElement("planeMasks");
    for (let i = 0; i < this.maskCount; i++) {
      let maskType = this.getMaskType(i);
      let maskCategory = this.getMaskCategory(i);
      let maskLocation = this.getMaskLocation(i);
      if (maskType == null || maskCategory == null || maskLocation == null) continue;
      let maskElement = createXmlElement("planeMask", { id: i, type: maskType, category: maskCategory });
      maskElement.appendChildElement("location", { x: maskLocation.x, y: maskLocation.y, z: maskLocation.z });
      xmlElement.appendChild(maskElement);
    }
    return xmlElement;
  }
  getMaskLocation(index) {
    return index < 0 || index >= this.maskCount ? null : (this._masks?.getWithIndex(index)?.loc ?? null);
  }
  getMaskType(index) {
    return index < 0 || index >= this.maskCount ? null : (this._masks?.getWithIndex(index)?.type ?? null);
  }
  getMaskCategory(index) {
    return index < 0 || index >= this.maskCount ? null : (this._masks?.getWithIndex(index)?.category ?? null);
  }
};
