var PresentOpenedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PresentOpenedMessageEvent");
  }
  constructor(callback) {
    super(callback, PresentOpenedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
