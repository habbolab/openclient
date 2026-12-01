var TargetedOfferEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TargetedOfferEvent");
  }
  constructor(e) {
    super(e, TargetedOfferParser);
  }
  getParser() {
    return this._parser;
  }
};
