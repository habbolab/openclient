var CloseConnectionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CloseConnectionMessageEvent");
  }
  constructor(e) {
    super(e, CloseConnectionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
