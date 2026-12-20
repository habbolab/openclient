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
  constructor(wrapper) {
    this.productCode = wrapper.readString();
    this.emeraldPrice = wrapper.readInteger();
    this.isFeatured = wrapper.readBoolean();
    this.isLimited = wrapper.readBoolean();
    this.mintLimit = wrapper.readInteger();
    this.mintedCount = wrapper.readInteger();
    this.productInfo = new CollectibleBaseItem(wrapper);
  }
};
