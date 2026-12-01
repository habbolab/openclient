var ShoutMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ShoutMessageEvent");
  }
  constructor(e) {
    super(e, ChatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
