var FigureSetData = class {
  static {
    __name(this, "FigureSetData");
  }
  _palettes = new Map();
  _setTypes = new Map();
  dispose() {}
  parse(e) {
    if (e == null) return false;
    let firstXmlChild = getFirstXmlChild(e, "colors");
    for (let a of getXmlChildren(firstXmlChild, "palette"))
      this._palettes.set(a.getAttribute("id") ?? "", new Palette(a));
    let firstXmlChild2 = getFirstXmlChild(e, "sets");
    for (let a of getXmlChildren(firstXmlChild2, "settype"))
      this._setTypes.set(a.getAttribute("type") ?? "", new SetType(a));
    return true;
  }
  injectXML(e) {
    if (e == null) return;
    let firstXmlChild = getFirstXmlChild(e, "sets");
    for (let r of getXmlChildren(firstXmlChild, "settype")) {
      let attribute = r.getAttribute("type") ?? "";
      let s = this._setTypes.get(attribute);
      if (s != null) {
        s.cleanUp(r);
      } else {
        this._setTypes.set(attribute, new SetType(r));
      }
    }
    this.appendXML(e);
  }
  appendXML(e) {
    if (e == null) return false;
    let firstXmlChild = getFirstXmlChild(e, "colors");
    for (let a of getXmlChildren(firstXmlChild, "palette")) {
      let attribute = a.getAttribute("id") ?? "";
      let o = this._palettes.get(attribute);
      if (o == null) {
        this._palettes.set(attribute, new Palette(a));
      } else {
        o.append(a);
      }
    }
    let firstXmlChild2 = getFirstXmlChild(e, "sets");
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
    let r = [];
    for (let a of this._setTypes.values())
      if (a.isMandatory(e, t)) {
        r.push(a.type);
      }
    return r;
  }
  getDefaultPartSet(e, t) {
    return this._setTypes.get(e)?.getDefaultPartSet(t) ?? null;
  }
  getSetType(e) {
    return this._setTypes.get(e) ?? null;
  }
  getPalette(e) {
    return this._palettes.get(String(e)) ?? null;
  }
  getFigurePartSet(e) {
    for (let t of this._setTypes.values()) {
      let partSet = t.getPartSet(e);
      if (partSet != null) return partSet;
    }
    return null;
  }
};
