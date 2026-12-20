var CatalogPublishedMessageParser = class {
  static {
    __name(this, "CatalogPublishedMessageParser");
  }
  instantlyRefreshCatalogue = false;
  newFurniDataHash = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this.instantlyRefreshCatalogue = wrapper.readBoolean();
    if (wrapper.bytesAvailable) {
      this.newFurniDataHash = wrapper.readString();
    }
    return true;
  }
};
