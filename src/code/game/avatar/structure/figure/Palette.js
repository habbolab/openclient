var Palette = class {
  static {
    __name(this, "Palette");
  }
  _id;
  _colors = new Map();
  constructor(e) {
    this._id = getXmlIntAttribute(e, "id");
    this.append(e);
  }
  append(e) {
    for (let t of getXmlChildren(e, "color")) this._colors.set(getXmlIntAttribute(t, "id"), new PartColor(t));
  }
  get id() {
    return this._id;
  }
  getColor(e) {
    return this._colors.get(e) ?? null;
  }
  get colors() {
    return this._colors;
  }
};
