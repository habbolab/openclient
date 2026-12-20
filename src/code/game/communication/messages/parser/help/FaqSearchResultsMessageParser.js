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
      let faqId = wrapper.readInteger();
      let title = wrapper.readString();
      this._data.add(faqId, title);
    }
    return true;
  }
  get data() {
    return this._data;
  }
};
