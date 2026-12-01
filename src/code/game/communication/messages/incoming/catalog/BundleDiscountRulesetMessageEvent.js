var BundleDiscountRulesetMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BundleDiscountRulesetMessageEvent");
  }
  constructor(e) {
    super(e, BundleDiscountRulesetMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
