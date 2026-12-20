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
  parse(wrapper) {
    return wrapper
      ? ((this._userIndex = wrapper.readInteger()), (this._specialSystemType = wrapper.readInteger()), true)
      : false;
  }
};
