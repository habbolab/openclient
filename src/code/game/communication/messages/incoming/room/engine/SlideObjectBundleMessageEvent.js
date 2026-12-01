var SlideObjectBundleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SlideObjectBundleMessageEvent");
  }
  constructor(e) {
    super(e, SlideObjectBundleMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
