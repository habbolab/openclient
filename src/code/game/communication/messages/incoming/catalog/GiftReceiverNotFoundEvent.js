var GiftReceiverNotFoundEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GiftReceiverNotFoundEvent");
  }
  constructor(callback) {
    super(callback, GiftReceiverNotFoundParser);
  }
  getParser() {
    return this._parser;
  }
};
