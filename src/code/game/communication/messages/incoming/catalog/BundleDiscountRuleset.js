var BundleDiscountRuleset = class {
  static {
    __name(this, "BundleDiscountRuleset");
  }
  maxPurchaseSize;
  bundleSize;
  bundleDiscountSize;
  bonusThreshold;
  additionalBonusDiscountThresholdQuantities;
  constructor(e) {
    this.maxPurchaseSize = e.readInteger();
    this.bundleSize = e.readInteger();
    this.bundleDiscountSize = e.readInteger();
    this.bonusThreshold = e.readInteger();
    this.additionalBonusDiscountThresholdQuantities = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.additionalBonusDiscountThresholdQuantities.push(e.readInteger());
  }
};
