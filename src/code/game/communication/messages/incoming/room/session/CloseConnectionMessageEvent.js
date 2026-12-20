var CloseConnectionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CloseConnectionMessageEvent");
  }
  constructor(callback) {
    super(callback, CloseConnectionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
