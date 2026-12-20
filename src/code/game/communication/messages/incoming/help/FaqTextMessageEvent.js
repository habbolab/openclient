var FaqTextMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqTextMessageEvent");
  }
  constructor(callback) {
    super(callback, FaqTextMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
