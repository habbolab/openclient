var InstantMessageErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InstantMessageErrorEvent");
  }
  constructor(callback) {
    super(callback, InstantMessageErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
