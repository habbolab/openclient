var ActivePartSet = class {
  static {
    __name(this, "ActivePartSet");
  }
  _id;
  _parts;
  constructor(e) {
    this._id = getXmlAttribute(e, "id");
    this._parts = getXmlChildren(e, "activePart").map((t) => getXmlAttribute(t, "set-type"));
  }
  get id() {
    return this._id;
  }
  get parts() {
    return this._parts;
  }
};
