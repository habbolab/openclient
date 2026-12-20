var CatalogPageExpirationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogPageExpirationEvent");
  }
  constructor(callback) {
    super(callback, CatalogPageExpirationParser);
  }
  getParser() {
    return this._parser;
  }
};
