var AddDataContainer = class {
  static {
    __name(this, "AddDataContainer");
  }
  _id;
  _align;
  _base;
  _ink;
  _blend = 1;
  constructor(xml) {
    this._id = getXmlAttribute(xml, "id");
    this._align = getXmlAttribute(xml, "align");
    this._base = getXmlAttribute(xml, "base");
    this._ink = getXmlAttribute(xml, "ink");
    if (getXmlAttribute(xml, "blend").length > 0) {
      this._blend = getXmlFloatAttribute(xml, "blend", 1);
      if (this._blend > 1) {
        this._blend /= 100;
      }
    }
  }
  get id() {
    return this._id;
  }
  get align() {
    return this._align;
  }
  get base() {
    return this._base;
  }
  get ink() {
    return this._ink;
  }
  get blend() {
    return this._blend;
  }
  get isBlended() {
    return this._blend !== 1;
  }
};
