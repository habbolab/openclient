var SetType = class {
  static {
    __name(this, "SetType");
  }
  _partSets = new HabboMap();
  _type;
  _paletteID;
  _isMandatory = new Map();
  constructor(e) {
    this._type = getXmlAttribute(e, "type");
    this._paletteID = getXmlIntAttribute(e, "paletteid");
    this._isMandatory.set("F", [getXmlIntAttribute(e, "mand_f_0") !== 0, getXmlIntAttribute(e, "mand_f_1") !== 0]);
    this._isMandatory.set("M", [getXmlIntAttribute(e, "mand_m_0") !== 0, getXmlIntAttribute(e, "mand_m_1") !== 0]);
    this.append(e);
  }
  dispose() {
    for (let e of this._partSets.getValues()) e.dispose();
    this._partSets.dispose();
  }
  cleanUp(e) {
    for (let t of getXmlChildren(e, "set")) {
      let xmlAttribute = getXmlAttribute(t, "id");
      let value = this._partSets.getValue(xmlAttribute);
      if (value != null) {
        value.dispose();
        this._partSets.remove(xmlAttribute);
      }
    }
  }
  append(e) {
    for (let t of getXmlChildren(e, "set"))
      this._partSets.add(getXmlAttribute(t, "id"), new FigurePartSet(t, this._type));
  }
  getDefaultPartSet(e) {
    let keys = this._partSets.getKeys();
    for (let i = keys.length - 1; i >= 0; i--) {
      let value = this._partSets.getValue(keys[i]);
      if (value != null && value.clubLevel === 0 && (value.gender === e || value.gender === "U")) return value;
    }
    return null;
  }
  getPartSet(e) {
    return this._partSets.getValue(String(e)) ?? null;
  }
  get type() {
    return this._type;
  }
  get paletteID() {
    return this._paletteID;
  }
  isMandatory(e, t) {
    if (e == null || e.length === 0) return false;
    let r = this._isMandatory.get(e.toUpperCase());
    return r == null ? false : (r[Math.min(t, 1)] ?? false);
  }
  optionalFromClubLevel(e) {
    if (e == null || e.length === 0) return -1;
    let t = this._isMandatory.get(e.toUpperCase());
    return t == null ? -1 : t.indexOf(false);
  }
  get partSets() {
    return this._partSets;
  }
};
