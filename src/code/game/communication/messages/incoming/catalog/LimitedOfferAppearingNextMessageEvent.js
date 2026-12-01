var LimitedOfferAppearingNextMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LimitedOfferAppearingNextMessageEvent");
  }
  constructor(e) {
    super(e, LimitedOfferAppearingNextMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
