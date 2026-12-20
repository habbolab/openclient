var GuideSessionEndedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionEndedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionEndedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
