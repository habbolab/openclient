var ThreadMessagesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ThreadMessagesMessageEvent");
  }
  constructor(e) {
    super(e, ThreadMessagesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
