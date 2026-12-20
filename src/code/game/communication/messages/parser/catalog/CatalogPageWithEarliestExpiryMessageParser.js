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
  parse(wrapper) {
    this.pageName = wrapper.readString();
    this.secondsToExpiry = wrapper.readInteger();
    this.image = wrapper.readString();
    return true;
  }
};
