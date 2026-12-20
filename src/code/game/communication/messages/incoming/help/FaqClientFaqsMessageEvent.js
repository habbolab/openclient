var FaqClientFaqsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqClientFaqsMessageEvent");
  }
  constructor(callback) {
    super(callback, FaqClientFaqsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
