var ProductOfferMessageParser = class {
  static {
    __name(this, "ProductOfferMessageParser");
  }
  offerData = null;
  flush() {
    return true;
  }
  parse(e) {
    this.offerData = new CatalogPageMessageOfferData(e);
    return true;
  }
};
