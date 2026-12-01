var Game2UserLeftGameMessageParser = class {
  static {
    __name(this, "Game2UserLeftGameMessageParser");
  }
  _userId = 0;
  flush() {
    return false;
  }
  parse(e) {
    this._userId = e.readInteger();
    return true;
  }
  get userId() {
    return this._userId;
  }
};
