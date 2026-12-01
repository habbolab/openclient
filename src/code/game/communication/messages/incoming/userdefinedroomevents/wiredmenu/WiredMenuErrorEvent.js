var WiredMenuErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredMenuErrorEvent");
  }
  constructor(e) {
    super(e, WiredMenuErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
