var Game2UserLeftGameMessageParser = class {
  static {
    __name(this, "Game2UserLeftGameMessageParser");
  }
  _userId = 0;
  flush() {
    return false;
  }
  parse(wrapper) {
    this._userId = wrapper.readInteger();
    return true;
  }
  get userId() {
    return this._userId;
  }
};
