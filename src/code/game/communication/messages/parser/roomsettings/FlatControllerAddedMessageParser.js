var FlatControllerAddedMessageParser = class {
  static {
    __name(this, "FlatControllerAddedMessageParser");
  }
  _flatId = 0;
  _data = null;
  flush() {
    return true;
  }
  parse(e) {
    this._flatId = e.readInteger();
    this._data = new FlatControllerData(e);
    return true;
  }
  get flatId() {
    return this._flatId;
  }
  get data() {
    return this._data;
  }
};
