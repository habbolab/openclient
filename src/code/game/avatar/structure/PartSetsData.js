var PartSetsData = class {
  static {
    __name(this, "PartSetsData");
  }
  _parts = new Map();
  _activePartSets = new Map();
  parse(xml) {
    if (xml == null) return false;
    let partSetXml = getXmlChildren(xml, "partSet")[0];
    for (let r of getXmlChildren(partSetXml, "part"))
      this._parts.set(getXmlAttribute(r, "set-type"), new PartDefinition(r));
    for (let r of getXmlChildren(xml, "activePartSet"))
      this._activePartSets.set(getXmlAttribute(r, "id"), new ActivePartSet(r));
    return true;
  }
  appendXML(xml) {
    if (xml == null) return false;
    let partSetXml = getXmlChildren(xml, "partSet")[0];
    for (let r of getXmlChildren(partSetXml, "part"))
      this._parts.set(getXmlAttribute(r, "set-type"), new PartDefinition(r));
    for (let r of getXmlChildren(xml, "activePartSet"))
      this._activePartSets.set(getXmlAttribute(r, "id"), new ActivePartSet(r));
    return false;
  }
  getActiveParts(actionDefinition) {
    return this._activePartSets.get(actionDefinition.activePartSet)?.parts ?? [];
  }
  getPartDefinition(partType) {
    return this._parts.get(partType) ?? null;
  }
  addPartDefinition(xml) {
    let xmlAttribute = getXmlAttribute(xml, "set-type");
    if (!this._parts.has(xmlAttribute)) {
      this._parts.set(xmlAttribute, new PartDefinition(xml));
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
