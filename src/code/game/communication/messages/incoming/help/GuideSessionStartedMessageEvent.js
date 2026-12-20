var GuideSessionStartedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionStartedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionStartedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
