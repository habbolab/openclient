var AssetAlias = class {
  static {
    __name(this, "AssetAlias");
  }
  _name;
  _link;
  _flipH;
  _flipV;
  constructor(e) {
    this._name = getXmlAttribute(e, "name");
    this._link = getXmlAttribute(e, "link");
    this._flipH = getXmlBooleanAttribute(e, "fliph");
    this._flipV = getXmlBooleanAttribute(e, "flipv");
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
