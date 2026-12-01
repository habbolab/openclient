var GuideSessionMessageMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionMessageMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
