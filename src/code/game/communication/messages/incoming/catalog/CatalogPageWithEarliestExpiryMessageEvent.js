var CatalogPageWithEarliestExpiryMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogPageWithEarliestExpiryMessageEvent");
  }
  constructor(e) {
    super(e, CatalogPageWithEarliestExpiryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
