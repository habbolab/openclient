var GuideSessionAttachedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionAttachedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionAttachedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
