var RecolorUpdateData = class {
  static {
    __name(this, "RecolorUpdateData");
  }
  _furniIds = [];
  _red;
  _green;
  _blue;
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._furniIds.push(e.readInteger());
    this._red = e.readShort();
    this._green = e.readShort();
    this._blue = e.readShort();
  }
  get furniIds() {
    return this._furniIds;
  }
  get red() {
    return this._red;
  }
  get green() {
    return this._green;
  }
  get blue() {
    return this._blue;
  }
};
