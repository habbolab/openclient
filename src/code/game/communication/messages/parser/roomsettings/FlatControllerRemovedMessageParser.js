var FlatControllerRemovedMessageParser = class {
  static {
    __name(this, "FlatControllerRemovedMessageParser");
  }
  _flatId = 0;
  _userId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._flatId = e.readInteger();
    this._userId = e.readInteger();
    return true;
  }
  get flatId() {
    return this._flatId;
  }
  get userId() {
    return this._userId;
  }
};
