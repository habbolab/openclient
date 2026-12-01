var PartSetsData = class {
  static {
    __name(this, "PartSetsData");
  }
  _parts = new Map();
  _activePartSets = new Map();
  parse(e) {
    if (e == null) return false;
    let t = getXmlChildren(e, "partSet")[0];
    for (let r of getXmlChildren(t, "part")) this._parts.set(getXmlAttribute(r, "set-type"), new PartDefinition(r));
    for (let r of getXmlChildren(e, "activePartSet"))
      this._activePartSets.set(getXmlAttribute(r, "id"), new ActivePartSet(r));
    return true;
  }
  appendXML(e) {
    if (e == null) return false;
    let t = getXmlChildren(e, "partSet")[0];
    for (let r of getXmlChildren(t, "part")) this._parts.set(getXmlAttribute(r, "set-type"), new PartDefinition(r));
    for (let r of getXmlChildren(e, "activePartSet"))
      this._activePartSets.set(getXmlAttribute(r, "id"), new ActivePartSet(r));
    return false;
  }
  getActiveParts(e) {
    return this._activePartSets.get(e.activePartSet)?.parts ?? [];
  }
  getPartDefinition(e) {
    return this._parts.get(e) ?? null;
  }
  addPartDefinition(e) {
    let t = getXmlAttribute(e, "set-type");
    if (!this._parts.has(t)) {
      this._parts.set(t, new PartDefinition(e));
    }
    return this._parts.get(t);
  }
  get parts() {
    return this._parts;
  }
  get activePartSets() {
    return this._activePartSets;
  }
  getActivePartSet(e) {
    return this._activePartSets.get(e.activePartSet) ?? null;
  }
};
