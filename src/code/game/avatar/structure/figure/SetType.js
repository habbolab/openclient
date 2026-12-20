var SetType = class {
  static {
    __name(this, "SetType");
  }
  _partSets = new HabboMap();
  _type;
  _paletteID;
  _isMandatory = new Map();
  constructor(xml) {
    this._type = getXmlAttribute(xml, "type");
    this._paletteID = getXmlIntAttribute(xml, "paletteid");
    this._isMandatory.set("F", [getXmlIntAttribute(xml, "mand_f_0") !== 0, getXmlIntAttribute(xml, "mand_f_1") !== 0]);
    this._isMandatory.set("M", [getXmlIntAttribute(xml, "mand_m_0") !== 0, getXmlIntAttribute(xml, "mand_m_1") !== 0]);
    this.append(xml);
  }
  dispose() {
    for (let partSet of this._partSets.getValues()) partSet.dispose();
    this._partSets.dispose();
  }
  cleanUp(xml) {
    for (let setXml of getXmlChildren(xml, "set")) {
      let xmlAttribute = getXmlAttribute(setXml, "id");
      let value = this._partSets.getValue(xmlAttribute);
      if (value != null) {
        value.dispose();
        this._partSets.remove(xmlAttribute);
      }
    }
  }
  append(xml) {
    for (let setXml of getXmlChildren(xml, "set"))
      this._partSets.add(getXmlAttribute(setXml, "id"), new FigurePartSet(setXml, this._type));
  }
  getDefaultPartSet(gender) {
    let keys = this._partSets.getKeys();
    for (let i = keys.length - 1; i >= 0; i--) {
      let value = this._partSets.getValue(keys[i]);
      if (value != null && value.clubLevel === 0 && (value.gender === gender || value.gender === "U")) return value;
    }
    return null;
  }
  getPartSet(id) {
    return this._partSets.getValue(String(id)) ?? null;
  }
  get type() {
    return this._type;
  }
  get paletteID() {
    return this._paletteID;
  }
  isMandatory(gender, clubLevel) {
    if (gender == null || gender.length === 0) return false;
    let mandatory = this._isMandatory.get(gender.toUpperCase());
    return mandatory == null ? false : (mandatory[Math.min(clubLevel, 1)] ?? false);
  }
  optionalFromClubLevel(gender) {
    if (gender == null || gender.length === 0) return -1;
    let mandatory = this._isMandatory.get(gender.toUpperCase());
    return mandatory == null ? -1 : mandatory.indexOf(false);
  }
  get partSets() {
    return this._partSets;
  }
};
