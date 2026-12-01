var GuideSessionPartnerIsTypingMessageParser = class {
  static {
    __name(this, "GuideSessionPartnerIsTypingMessageParser");
  }
  _isTyping = false;
  flush() {
    return true;
  }
  parse(e) {
    this._isTyping = e.readBoolean();
    return true;
  }
  get isTyping() {
    return this._isTyping;
  }
};
