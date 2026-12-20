var GuideOnDutyStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideOnDutyStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideOnDutyStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
