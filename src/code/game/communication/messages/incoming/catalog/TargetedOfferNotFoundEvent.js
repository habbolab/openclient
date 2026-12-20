var TargetedOfferNotFoundEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TargetedOfferNotFoundEvent");
  }
  constructor(callback) {
    super(callback, TargetedOfferNotFoundParser);
  }
  getParser() {
    return this._parser;
  }
};
