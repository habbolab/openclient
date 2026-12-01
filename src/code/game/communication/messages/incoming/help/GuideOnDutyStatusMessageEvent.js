var GuideOnDutyStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideOnDutyStatusMessageEvent");
  }
  constructor(e) {
    super(e, GuideOnDutyStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
