var TargetedOfferEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TargetedOfferEvent");
  }
  constructor(callback) {
    super(callback, TargetedOfferParser);
  }
  getParser() {
    return this._parser;
  }
};
