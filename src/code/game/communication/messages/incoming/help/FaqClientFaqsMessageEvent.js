var FaqClientFaqsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqClientFaqsMessageEvent");
  }
  constructor(e) {
    super(e, FaqClientFaqsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
