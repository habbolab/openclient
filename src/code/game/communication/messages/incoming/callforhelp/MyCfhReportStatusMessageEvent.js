var MyCfhReportStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MyCfhReportStatusMessageEvent");
  }
  constructor(e) {
    super(e, MyCfhReportStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
