var ObjectAddMessageParser = class {
  static {
    __name(this, "ObjectAddMessageParser");
  }
  _data = null;
  get data() {
    let e = this._data;
    if (e) {
      e.setReadOnly();
    }
    return e;
  }
  flush() {
    this._data = null;
    return true;
  }
  parse(e) {
    return !e || ((this._data = ObjectDataParser.parseObjectData(e)), !this._data)
      ? false
      : ((this._data.ownerName = e.readString()), true);
  }
};
