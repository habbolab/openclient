var GuideSessionPartnerIsTypingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionPartnerIsTypingMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionPartnerIsTypingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
