var CatalogPageExpirationParser = class {
  static {
    __name(this, "CatalogPageExpirationParser");
  }
  pageName = "";
  pageId = 0;
  secondsToExpiry = 0;
  image = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this.pageId = wrapper.readInteger();
    this.pageName = wrapper.readString();
    this.secondsToExpiry = wrapper.readInteger();
    this.image = wrapper.readString();
    return true;
  }
};
