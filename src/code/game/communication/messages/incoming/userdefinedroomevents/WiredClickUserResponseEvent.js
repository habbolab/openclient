var WiredClickUserResponseEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredClickUserResponseEvent");
  }
  constructor(e) {
    super(e, WiredClickUserResponseMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
