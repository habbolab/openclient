var GuideSessionStartedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionStartedMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionStartedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
