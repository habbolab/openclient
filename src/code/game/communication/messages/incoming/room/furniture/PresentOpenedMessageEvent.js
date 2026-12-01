var PresentOpenedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PresentOpenedMessageEvent");
  }
  constructor(e) {
    super(e, PresentOpenedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
