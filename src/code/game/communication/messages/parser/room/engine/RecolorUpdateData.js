var RecolorUpdateData = class {
  static {
    __name(this, "RecolorUpdateData");
  }
  _furniIds = [];
  _red;
  _green;
  _blue;
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._furniIds.push(wrapper.readInteger());
    this._red = wrapper.readShort();
    this._green = wrapper.readShort();
    this._blue = wrapper.readShort();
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
