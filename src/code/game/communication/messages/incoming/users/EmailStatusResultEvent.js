var EmailStatusResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "EmailStatusResultEvent");
  }
  constructor(e) {
    super(e, EmailStatusParser);
  }
  getParser() {
    return this._parser;
  }
};
