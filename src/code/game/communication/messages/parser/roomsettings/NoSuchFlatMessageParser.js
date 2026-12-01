var NoSuchFlatMessageParser = class {
  static {
    __name(this, "NoSuchFlatMessageParser");
  }
  _flatId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._flatId = e.readInteger();
    return true;
  }
  get flatId() {
    return this._flatId;
  }
};
