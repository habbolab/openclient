var InterstitialMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InterstitialMessageEvent");
  }
  constructor(callback) {
    super(callback, InterstitialMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
