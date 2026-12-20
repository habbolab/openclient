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
  getActiveParts(actionDefinition) {
    return this._activePartSets.get(actionDefinition.activePartSet)?.parts ?? [];
  }
  getPartDefinition(e) {
    return this._parts.get(e) ?? null;
  }
  addPartDefinition(e) {
    let xmlAttribute = getXmlAttribute(e, "set-type");
    if (!this._parts.has(xmlAttribute)) {
      this._parts.set(xmlAttribute, new PartDefinition(e));
    }
    return this._parts.get(xmlAttribute);
  }
  get parts() {
    return this._parts;
  }
  get activePartSets() {
    return this._activePartSets;
  }
  getActivePartSet(actionDefinition) {
    return this._activePartSets.get(actionDefinition.activePartSet) ?? null;
  }
};
