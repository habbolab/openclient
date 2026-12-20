var WiredMenuErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredMenuErrorEvent");
  }
  constructor(callback) {
    super(callback, WiredMenuErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
