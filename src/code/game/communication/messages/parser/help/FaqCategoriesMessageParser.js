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
  parse(wrapper) {
    this._data = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let habboMap = new HabboMap();
      let s = wrapper.readInteger();
      let o = wrapper.readString();
      let d = wrapper.readInteger();
      habboMap.add("name", o);
      habboMap.add("count", d);
      this._data.add(s, habboMap);
    }
    return true;
  }
  get data() {
    return this._data;
  }
};
