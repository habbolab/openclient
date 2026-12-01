var SpecialSystemChatMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SpecialSystemChatMessageEvent");
  }
  constructor(e) {
    super(e, SpecialSystemChatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
