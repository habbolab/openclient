var ObjectUpdateMessageParser = class {
  static {
    __name(this, "ObjectUpdateMessageParser");
  }
  _data = null;
  get data() {
    let data = this._data;
    if (data) {
      data.setReadOnly();
    }
    return data;
  }
  flush() {
    this._data = null;
    return true;
  }
  parse(wrapper) {
    return wrapper ? ((this._data = ObjectDataParser.parseObjectData(wrapper)), true) : false;
  }
};
