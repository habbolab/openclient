var FlatCreatedMessageParser = class {
  static {
    __name(this, "FlatCreatedMessageParser");
  }
  _flatId = 0;
  _flatName = "";
  flush() {
    return true;
  }
  parse(e) {
    this._flatId = e.readInteger();
    this._flatName = e.readString();
    return true;
  }
  get flatId() {
    return this._flatId;
  }
  get flatName() {
    return this._flatName;
  }
};
