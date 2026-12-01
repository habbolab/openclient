var GuideSessionErrorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionErrorMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
