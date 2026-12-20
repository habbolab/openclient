var AssetAlias = class {
  static {
    __name(this, "AssetAlias");
  }
  _name;
  _link;
  _flipH;
  _flipV;
  constructor(xml) {
    this._name = getXmlAttribute(xml, "name");
    this._link = getXmlAttribute(xml, "link");
    this._flipH = getXmlBooleanAttribute(xml, "fliph");
    this._flipV = getXmlBooleanAttribute(xml, "flipv");
  }
  get name() {
    return this._name;
  }
  get link() {
    return this._link;
  }
  get flipH() {
    return this._flipH;
  }
  get flipV() {
    return this._flipV;
  }
};
