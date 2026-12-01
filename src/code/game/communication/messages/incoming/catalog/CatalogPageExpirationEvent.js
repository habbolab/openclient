var CatalogPageExpirationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogPageExpirationEvent");
  }
  constructor(e) {
    super(e, CatalogPageExpirationParser);
  }
  getParser() {
    return this._parser;
  }
};
