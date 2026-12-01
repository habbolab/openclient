var GuideSessionEndedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionEndedMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionEndedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
