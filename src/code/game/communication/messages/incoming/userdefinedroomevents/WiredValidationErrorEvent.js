var WiredValidationErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredValidationErrorEvent");
  }
  constructor(callback) {
    super(callback, WiredValidationErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
