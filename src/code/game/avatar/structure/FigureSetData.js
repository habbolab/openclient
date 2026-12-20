var FigureSetData = class {
  static {
    __name(this, "FigureSetData");
  }
  _palettes = new Map();
  _setTypes = new Map();
  dispose() {}
  parse(xml) {
    if (xml == null) return false;
    let firstXmlChild = getFirstXmlChild(xml, "colors");
    for (let a of getXmlChildren(firstXmlChild, "palette"))
      this._palettes.set(a.getAttribute("id") ?? "", new Palette(a));
    let firstXmlChild2 = getFirstXmlChild(xml, "sets");
    for (let a of getXmlChildren(firstXmlChild2, "settype"))
      this._setTypes.set(a.getAttribute("type") ?? "", new SetType(a));
    return true;
  }
  injectXML(xml) {
    if (xml == null) return;
    let firstXmlChild = getFirstXmlChild(xml, "sets");
    for (let setTypeXml of getXmlChildren(firstXmlChild, "settype")) {
      let attribute = setTypeXml.getAttribute("type") ?? "";
      let setType = this._setTypes.get(attribute);
      if (setType != null) {
        setType.cleanUp(setTypeXml);
      } else {
        this._setTypes.set(attribute, new SetType(setTypeXml));
      }
    }
    this.appendXML(xml);
  }
  appendXML(xml) {
    if (xml == null) return false;
    let firstXmlChild = getFirstXmlChild(xml, "colors");
    for (let a of getXmlChildren(firstXmlChild, "palette")) {
      let attribute = a.getAttribute("id") ?? "";
      let o = this._palettes.get(attribute);
      if (o == null) {
        this._palettes.set(attribute, new Palette(a));
      } else {
        o.append(a);
      }
    }
    let firstXmlChild2 = getFirstXmlChild(xml, "sets");
    for (let a of getXmlChildren(firstXmlChild2, "settype")) {
      let attribute = a.getAttribute("type") ?? "";
      let o = this._setTypes.get(attribute);
      if (o == null) {
        this._setTypes.set(attribute, new SetType(a));
      } else {
        o.append(a);
      }
    }
    return false;
  }
  getMandatorySetTypeIds(e, t) {
    let setTypeIds = [];
    for (let setType of this._setTypes.values())
      if (setType.isMandatory(e, t)) {
        setTypeIds.push(setType.type);
      }
    return setTypeIds;
  }
  getDefaultPartSet(setTypeId, t) {
    return this._setTypes.get(setTypeId)?.getDefaultPartSet(t) ?? null;
  }
  getSetType(type) {
    return this._setTypes.get(type) ?? null;
  }
  getPalette(paletteId) {
    return this._palettes.get(String(paletteId)) ?? null;
  }
  getFigurePartSet(partSetId) {
    for (let setType of this._setTypes.values()) {
      let partSet = setType.getPartSet(partSetId);
      if (partSet != null) return partSet;
    }
    return null;
  }
};
