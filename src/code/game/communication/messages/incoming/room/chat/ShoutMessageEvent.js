var ShoutMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ShoutMessageEvent");
  }
  constructor(callback) {
    super(callback, ChatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
