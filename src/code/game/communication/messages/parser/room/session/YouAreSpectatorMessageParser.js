var YouAreSpectatorMessageParser = class {
  static {
    __name(this, "YouAreSpectatorMessageParser");
  }
  _flatId = 0;
  get flatId() {
    return this._flatId;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._flatId = wrapper.readInteger();
    return true;
  }
};
