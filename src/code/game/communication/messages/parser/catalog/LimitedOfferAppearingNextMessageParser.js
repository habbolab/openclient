var LimitedOfferAppearingNextMessageParser = class {
  static {
    __name(this, "LimitedOfferAppearingNextMessageParser");
  }
  appearsInSeconds = -1;
  pageId = -1;
  offerId = -1;
  productType = "";
  flush() {
    this.appearsInSeconds = -1;
    this.pageId = -1;
    this.offerId = -1;
    this.productType = "";
    return true;
  }
  parse(wrapper) {
    this.appearsInSeconds = wrapper.readInteger();
    this.pageId = wrapper.readInteger();
    this.offerId = wrapper.readInteger();
    this.productType = wrapper.readString();
    return true;
  }
};
