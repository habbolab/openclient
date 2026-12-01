var GuideReportingStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideReportingStatusMessageEvent");
  }
  constructor(e) {
    super(e, GuideReportingStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
