var MyCfhReportStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MyCfhReportStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, MyCfhReportStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
