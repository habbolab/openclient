var GuideSessionMessageMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionMessageMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
