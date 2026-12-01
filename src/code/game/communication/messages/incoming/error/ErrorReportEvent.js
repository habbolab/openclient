var ErrorReportEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ErrorReportEvent");
  }
  constructor(e) {
    super(e, ErrorReportMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
