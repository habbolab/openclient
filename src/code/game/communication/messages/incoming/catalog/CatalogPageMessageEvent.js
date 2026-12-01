var CatalogPageMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogPageMessageEvent");
  }
  constructor(e) {
    super(e, CatalogPageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
