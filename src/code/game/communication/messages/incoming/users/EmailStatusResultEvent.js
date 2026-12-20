var EmailStatusResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "EmailStatusResultEvent");
  }
  constructor(callback) {
    super(callback, EmailStatusParser);
  }
  getParser() {
    return this._parser;
  }
};
