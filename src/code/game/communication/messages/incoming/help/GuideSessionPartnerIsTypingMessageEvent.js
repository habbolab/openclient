var GuideSessionPartnerIsTypingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionPartnerIsTypingMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionPartnerIsTypingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
