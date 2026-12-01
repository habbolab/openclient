var FaqSearchResultsMessageParser = class {
  static {
    __name(this, "FaqSearchResultsMessageParser");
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
      let a = e.readInteger();
      let s = e.readString();
      this._data.add(a, s);
    }
    return true;
  }
  get data() {
    return this._data;
  }
};
