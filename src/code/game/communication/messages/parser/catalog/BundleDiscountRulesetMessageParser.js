var BundleDiscountRulesetMessageParser = class {
  static {
    __name(this, "BundleDiscountRulesetMessageParser");
  }
  bundleDiscountRuleset = null;
  flush() {
    this.bundleDiscountRuleset = null;
    return true;
  }
  parse(e) {
    this.bundleDiscountRuleset = new BundleDiscountRuleset(e);
    return true;
  }
};
