var CatalogPublishedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogPublishedMessageEvent");
  }
  constructor(e) {
    super(e, CatalogPublishedMessageParser);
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
