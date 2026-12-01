var UserTypingMessageParser = class {
  static {
    __name(this, "UserTypingMessageParser");
  }
  _userId = 0;
  _isTyping = false;
  get userId() {
    return this._userId;
  }
  get isTyping() {
    return this._isTyping;
  }
  flush() {
    this._userId = 0;
    this._isTyping = false;
    return true;
  }
  parse(e) {
    return e ? ((this._userId = e.readInteger()), (this._isTyping = e.readInteger() === 1), true) : false;
  }
};
