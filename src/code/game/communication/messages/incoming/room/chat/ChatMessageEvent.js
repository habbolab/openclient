var ChatMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatMessageEvent");
  }
  constructor(e) {
    super(e, ChatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
