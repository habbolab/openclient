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
  parse(e) {
    this.pageId = e.readInteger();
    this.pageName = e.readString();
    this.secondsToExpiry = e.readInteger();
    this.image = e.readString();
    return true;
  }
};
