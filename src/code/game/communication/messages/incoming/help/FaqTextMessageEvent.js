var FaqTextMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqTextMessageEvent");
  }
  constructor(e) {
    super(e, FaqTextMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
