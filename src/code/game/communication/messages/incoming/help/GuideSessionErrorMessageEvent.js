var GuideSessionErrorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionErrorMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
