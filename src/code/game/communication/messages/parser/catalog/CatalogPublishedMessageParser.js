var CatalogPublishedMessageParser = class {
  static {
    __name(this, "CatalogPublishedMessageParser");
  }
  instantlyRefreshCatalogue = false;
  newFurniDataHash = "";
  flush() {
    return true;
  }
  parse(e) {
    this.instantlyRefreshCatalogue = e.readBoolean();
    if (e.bytesAvailable) {
      this.newFurniDataHash = e.readString();
    }
    return true;
  }
};
