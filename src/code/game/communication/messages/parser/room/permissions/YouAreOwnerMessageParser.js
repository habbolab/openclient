var YouAreOwnerMessageParser = class {
  static {
    __name(this, "YouAreOwnerMessageParser");
  }
  _flatId = 0;
  get flatId() {
    return this._flatId;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._flatId = e.readInteger();
    return true;
  }
};
