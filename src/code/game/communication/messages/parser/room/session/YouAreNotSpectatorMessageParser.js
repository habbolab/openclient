var YouAreNotSpectatorMessageParser = class {
  static {
    __name(this, "YouAreNotSpectatorMessageParser");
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
