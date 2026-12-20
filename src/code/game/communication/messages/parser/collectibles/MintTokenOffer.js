var MintTokenOffer = class {
  static {
    __name(this, "MintTokenOffer");
  }
  offerId;
  productCode;
  silverPrice;
  amountTokens;
  constructor(wrapper) {
    this.offerId = wrapper.readInteger();
    this.productCode = wrapper.readString();
    this.silverPrice = wrapper.readInteger();
    this.amountTokens = wrapper.readInteger();
  }
};
