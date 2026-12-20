var WiredClickUserResponseEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredClickUserResponseEvent");
  }
  constructor(callback) {
    super(callback, WiredClickUserResponseMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
