var CatalogPublishedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogPublishedMessageEvent");
  }
  constructor(callback) {
    super(callback, CatalogPublishedMessageParser);
  }
  getParser() {
    return this._parser;
  }
  get instantlyRefreshCatalogue() {
    return this.getParser().instantlyRefreshCatalogue;
  }
  get newFurniDataHash() {
    return this.getParser().newFurniDataHash;
  }
};
