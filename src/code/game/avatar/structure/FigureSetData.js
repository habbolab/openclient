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
    for (let paletteXml of getXmlChildren(firstXmlChild, "palette"))
      this._palettes.set(paletteXml.getAttribute("id") ?? "", new Palette(paletteXml));
    let setsXml = getFirstXmlChild(xml, "sets");
    for (let setTypeXml of getXmlChildren(setsXml, "settype"))
      this._setTypes.set(setTypeXml.getAttribute("type") ?? "", new SetType(setTypeXml));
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
    for (let paletteXml of getXmlChildren(firstXmlChild, "palette")) {
      let attribute = paletteXml.getAttribute("id") ?? "";
      let palette = this._palettes.get(attribute);
      if (palette == null) {
        this._palettes.set(attribute, new Palette(paletteXml));
      } else {
        palette.append(paletteXml);
      }
    }
    let setsXml = getFirstXmlChild(xml, "sets");
    for (let setTypeXml of getXmlChildren(setsXml, "settype")) {
      let attribute = setTypeXml.getAttribute("type") ?? "";
      let setType = this._setTypes.get(attribute);
      if (setType == null) {
        this._setTypes.set(attribute, new SetType(setTypeXml));
      } else {
        setType.append(setTypeXml);
      }
    }
    return false;
  }
  getMandatorySetTypeIds(gender, clubLevel) {
    let setTypeIds = [];
    for (let setType of this._setTypes.values())
      if (setType.isMandatory(gender, clubLevel)) {
        setTypeIds.push(setType.type);
      }
    return setTypeIds;
  }
  getDefaultPartSet(setTypeId, gender) {
    return this._setTypes.get(setTypeId)?.getDefaultPartSet(gender) ?? null;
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
