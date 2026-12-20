var GuideSessionDetachedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionDetachedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionDetachedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
