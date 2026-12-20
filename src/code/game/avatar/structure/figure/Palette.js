var Palette = class {
  static {
    __name(this, "Palette");
  }
  _id;
  _colors = new Map();
  constructor(xml) {
    this._id = getXmlIntAttribute(xml, "id");
    this.append(xml);
  }
  append(xml) {
    for (let colorXml of getXmlChildren(xml, "color"))
      this._colors.set(getXmlIntAttribute(colorXml, "id"), new PartColor(colorXml));
  }
  get id() {
    return this._id;
  }
  getColor(colorId) {
    return this._colors.get(colorId) ?? null;
  }
  get colors() {
    return this._colors;
  }
};
