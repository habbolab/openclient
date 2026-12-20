var CallForHelpResultMessageParser = class {
  static {
    __name(this, "CallForHelpResultMessageParser");
  }
  _resultType = -1;
  _messageText = "";
  flush() {
    this._resultType = -1;
    this._messageText = "";
    return true;
  }
  parse(wrapper) {
    this._resultType = wrapper.readInteger();
    this._messageText = wrapper.readString();
    return true;
  }
  get resultType() {
    return this._resultType;
  }
  get messageText() {
    return this._messageText;
  }
};
