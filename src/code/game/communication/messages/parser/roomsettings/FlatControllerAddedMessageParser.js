var FlatControllerAddedMessageParser = class {
  static {
    __name(this, "FlatControllerAddedMessageParser");
  }
  _flatId = 0;
  _data = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._flatId = wrapper.readInteger();
    this._data = new FlatControllerData(wrapper);
    return true;
  }
  get flatId() {
    return this._flatId;
  }
  get data() {
    return this._data;
  }
};
