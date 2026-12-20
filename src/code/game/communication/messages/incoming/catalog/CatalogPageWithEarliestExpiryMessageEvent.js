var CatalogPageWithEarliestExpiryMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogPageWithEarliestExpiryMessageEvent");
  }
  constructor(callback) {
    super(callback, CatalogPageWithEarliestExpiryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
