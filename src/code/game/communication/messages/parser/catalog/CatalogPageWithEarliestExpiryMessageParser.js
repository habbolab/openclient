var CatalogPageWithEarliestExpiryMessageParser = class {
  static {
    __name(this, "CatalogPageWithEarliestExpiryMessageParser");
  }
  pageName = "";
  secondsToExpiry = 0;
  image = "";
  flush() {
    return true;
  }
  parse(e) {
    this.pageName = e.readString();
    this.secondsToExpiry = e.readInteger();
    this.image = e.readString();
    return true;
  }
};
