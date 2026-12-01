var InterstitialMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InterstitialMessageEvent");
  }
  constructor(e) {
    super(e, InterstitialMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
