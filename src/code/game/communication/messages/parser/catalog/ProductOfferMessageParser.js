var ProductOfferMessageParser = class {
  static {
    __name(this, "ProductOfferMessageParser");
  }
  offerData = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.offerData = new CatalogPageMessageOfferData(wrapper);
    return true;
  }
};
