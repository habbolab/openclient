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
  parse(e) {
    this.appearsInSeconds = e.readInteger();
    this.pageId = e.readInteger();
    this.offerId = e.readInteger();
    this.productType = e.readString();
    return true;
  }
};
