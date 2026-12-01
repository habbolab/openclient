var GuideSessionAttachedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionAttachedMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionAttachedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
