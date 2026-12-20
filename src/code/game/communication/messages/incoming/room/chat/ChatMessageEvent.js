var ChatMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatMessageEvent");
  }
  constructor(callback) {
    super(callback, ChatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
