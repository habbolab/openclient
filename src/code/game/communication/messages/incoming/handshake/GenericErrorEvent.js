var GenericErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GenericErrorEvent");
  }
  constructor(e) {
    super(e, GenericErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
