var GuideReportingStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideReportingStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideReportingStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
