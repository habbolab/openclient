var InstantMessageErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InstantMessageErrorEvent");
  }
  constructor(e) {
    super(e, InstantMessageErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
