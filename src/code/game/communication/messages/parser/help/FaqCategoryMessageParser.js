var FaqCategoryMessageParser = class {
  static {
    __name(this, "FaqCategoryMessageParser");
  }
  _categoryId = -1;
  _description = null;
  _data = null;
  flush() {
    if (this._data) {
      this._data.dispose();
    }
    this._data = null;
    this._categoryId = -1;
    this._description = null;
    return true;
  }
  parse(e) {
    this._data = new HabboMap();
    this._categoryId = e.readInteger();
    this._description = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readString();
      this._data.add(a, s);
    }
    return true;
  }
  get categoryId() {
    return this._categoryId;
  }
  get description() {
    return this._description;
  }
  get data() {
    return this._data;
  }
};
