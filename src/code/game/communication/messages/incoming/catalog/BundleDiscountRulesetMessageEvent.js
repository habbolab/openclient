var BundleDiscountRulesetMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BundleDiscountRulesetMessageEvent");
  }
  constructor(callback) {
    super(callback, BundleDiscountRulesetMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
