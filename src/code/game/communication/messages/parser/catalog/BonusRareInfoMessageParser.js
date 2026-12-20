var BonusRareInfoMessageParser = class {
  static {
    __name(this, "BonusRareInfoMessageParser");
  }
  totalCoinsForBonus = -1;
  coinsStillRequiredToBuy = -1;
  productType = "";
  productClassId = -1;
  flush() {
    this.totalCoinsForBonus = -1;
    this.coinsStillRequiredToBuy = -1;
    this.productType = "";
    this.productClassId = -1;
    return true;
  }
  parse(wrapper) {
    this.productType = wrapper.readString();
    this.productClassId = wrapper.readInteger();
    this.totalCoinsForBonus = wrapper.readInteger();
    this.coinsStillRequiredToBuy = wrapper.readInteger();
    return true;
  }
};
