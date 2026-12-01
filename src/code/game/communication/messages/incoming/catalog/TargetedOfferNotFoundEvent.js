var TargetedOfferNotFoundEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TargetedOfferNotFoundEvent");
  }
  constructor(e) {
    super(e, TargetedOfferNotFoundParser);
  }
  getParser() {
    return this._parser;
  }
};
