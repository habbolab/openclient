var MintTokenOffer = class {
  static {
    __name(this, "MintTokenOffer");
  }
  offerId;
  productCode;
  silverPrice;
  amountTokens;
  constructor(e) {
    this.offerId = e.readInteger();
    this.productCode = e.readString();
    this.silverPrice = e.readInteger();
    this.amountTokens = e.readInteger();
  }
};
