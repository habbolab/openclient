var FaqCategoriesMessageParser = class {
  static {
    __name(this, "FaqCategoriesMessageParser");
  }
  _data = null;
  flush() {
    if (this._data) {
      this._data.dispose();
    }
    this._data = null;
    return true;
  }
  parse(e) {
    this._data = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new HabboMap();
      let s = e.readInteger();
      let o = e.readString();
      let d = e.readInteger();
      a.add("name", o);
      a.add("count", d);
      this._data.add(s, a);
    }
    return true;
  }
  get data() {
    return this._data;
  }
};
