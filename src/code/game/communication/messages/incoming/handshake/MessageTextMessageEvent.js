var MessageTextMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MessageTextMessageEvent");
  }
  constructor(callback) {
    super(callback, MessageTextMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
