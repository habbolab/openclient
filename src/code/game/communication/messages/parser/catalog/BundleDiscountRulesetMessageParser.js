var BundleDiscountRulesetMessageParser = class {
  static {
    __name(this, "BundleDiscountRulesetMessageParser");
  }
  bundleDiscountRuleset = null;
  flush() {
    this.bundleDiscountRuleset = null;
    return true;
  }
  parse(wrapper) {
    this.bundleDiscountRuleset = new BundleDiscountRuleset(wrapper);
    return true;
  }
};
