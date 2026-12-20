var SpecialSystemChatMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SpecialSystemChatMessageEvent");
  }
  constructor(callback) {
    super(callback, SpecialSystemChatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
