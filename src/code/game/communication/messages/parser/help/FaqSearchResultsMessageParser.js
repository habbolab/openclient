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
  parse(wrapper) {
    this._data = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readString();
      this._data.add(a, s);
    }
    return true;
  }
  get data() {
    return this._data;
  }
};
