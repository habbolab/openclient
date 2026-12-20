var ThreadMessagesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ThreadMessagesMessageEvent");
  }
  constructor(callback) {
    super(callback, ThreadMessagesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
