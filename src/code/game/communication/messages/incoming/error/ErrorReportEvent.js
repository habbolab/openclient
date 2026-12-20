var ErrorReportEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ErrorReportEvent");
  }
  constructor(callback) {
    super(callback, ErrorReportMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
