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
      let categoryId = wrapper.readInteger();
      let categoryName = wrapper.readString();
      let articleCount = wrapper.readInteger();
      habboMap.add("name", categoryName);
      habboMap.add("count", articleCount);
      this._data.add(categoryId, habboMap);
    }
    return true;
  }
  get data() {
    return this._data;
  }
};
