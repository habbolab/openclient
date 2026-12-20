var ActivePartSet = class {
  static {
    __name(this, "ActivePartSet");
  }
  _id;
  _parts;
  constructor(xml) {
    this._id = getXmlAttribute(xml, "id");
    this._parts = getXmlChildren(xml, "activePart").map((activePartXml) => getXmlAttribute(activePartXml, "set-type"));
  }
  get id() {
    return this._id;
  }
  get parts() {
    return this._parts;
  }
};
