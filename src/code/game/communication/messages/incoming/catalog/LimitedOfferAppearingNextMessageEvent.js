var LimitedOfferAppearingNextMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LimitedOfferAppearingNextMessageEvent");
  }
  constructor(callback) {
    super(callback, LimitedOfferAppearingNextMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
