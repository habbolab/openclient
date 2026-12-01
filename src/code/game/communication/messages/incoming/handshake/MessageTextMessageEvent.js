var MessageTextMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MessageTextMessageEvent");
  }
  constructor(e) {
    super(e, MessageTextMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
