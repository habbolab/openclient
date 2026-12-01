var GuideSessionDetachedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionDetachedMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionDetachedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
