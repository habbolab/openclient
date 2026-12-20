var GenericErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GenericErrorEvent");
  }
  constructor(callback) {
    super(callback, GenericErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
