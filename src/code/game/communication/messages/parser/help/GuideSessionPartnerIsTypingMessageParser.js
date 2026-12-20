var GuideSessionPartnerIsTypingMessageParser = class {
  static {
    __name(this, "GuideSessionPartnerIsTypingMessageParser");
  }
  _isTyping = false;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._isTyping = wrapper.readBoolean();
    return true;
  }
  get isTyping() {
    return this._isTyping;
  }
};
