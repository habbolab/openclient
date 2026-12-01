var WiredValidationErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredValidationErrorEvent");
  }
  constructor(e) {
    super(e, WiredValidationErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
