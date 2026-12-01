var SpecialSystemChatMessageParser = class {
  static {
    __name(this, "SpecialSystemChatMessageParser");
  }
  _userIndex = 0;
  _specialSystemType = 0;
  get userIndex() {
    return this._userIndex;
  }
  get specialSystemType() {
    return this._specialSystemType;
  }
  flush() {
    this._userIndex = 0;
    this._specialSystemType = 0;
    return true;
  }
  parse(e) {
    return e ? ((this._userIndex = e.readInteger()), (this._specialSystemType = e.readInteger()), true) : false;
  }
};
