var BundleDiscountRuleset = class {
  static {
    __name(this, "BundleDiscountRuleset");
  }
  maxPurchaseSize;
  bundleSize;
  bundleDiscountSize;
  bonusThreshold;
  additionalBonusDiscountThresholdQuantities;
  constructor(wrapper) {
    this.maxPurchaseSize = wrapper.readInteger();
    this.bundleSize = wrapper.readInteger();
    this.bundleDiscountSize = wrapper.readInteger();
    this.bonusThreshold = wrapper.readInteger();
    this.additionalBonusDiscountThresholdQuantities = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.additionalBonusDiscountThresholdQuantities.push(wrapper.readInteger());
  }
};
