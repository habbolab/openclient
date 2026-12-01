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
  parse(e) {
    this.productType = e.readString();
    this.productClassId = e.readInteger();
    this.totalCoinsForBonus = e.readInteger();
    this.coinsStillRequiredToBuy = e.readInteger();
    return true;
  }
};
