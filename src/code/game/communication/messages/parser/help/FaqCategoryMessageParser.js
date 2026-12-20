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
  parse(wrapper) {
    this._data = new HabboMap();
    this._categoryId = wrapper.readInteger();
    this._description = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let faqId = wrapper.readInteger();
      let title = wrapper.readString();
      this._data.add(faqId, title);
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
