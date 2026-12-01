var GiftReceiverNotFoundEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GiftReceiverNotFoundEvent");
  }
  constructor(e) {
    super(e, GiftReceiverNotFoundParser);
  }
  getParser() {
    return this._parser;
  }
};
