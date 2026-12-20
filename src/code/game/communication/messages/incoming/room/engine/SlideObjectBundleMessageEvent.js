var SlideObjectBundleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SlideObjectBundleMessageEvent");
  }
  constructor(callback) {
    super(callback, SlideObjectBundleMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
