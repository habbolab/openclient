var NftStoreOffer = class {
  static {
    __name(this, "NftStoreOffer");
  }
  productCode;
  emeraldPrice;
  isFeatured;
  isLimited;
  mintLimit;
  mintedCount;
  productInfo;
  constructor(e) {
    this.productCode = e.readString();
    this.emeraldPrice = e.readInteger();
    this.isFeatured = e.readBoolean();
    this.isLimited = e.readBoolean();
    this.mintLimit = e.readInteger();
    this.mintedCount = e.readInteger();
    this.productInfo = new CollectibleBaseItem(e);
  }
};
