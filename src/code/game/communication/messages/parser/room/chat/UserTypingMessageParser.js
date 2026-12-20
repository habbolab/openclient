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
  parse(wrapper) {
    return wrapper
      ? ((this._userId = wrapper.readInteger()), (this._isTyping = wrapper.readInteger() === 1), true)
      : false;
  }
};
