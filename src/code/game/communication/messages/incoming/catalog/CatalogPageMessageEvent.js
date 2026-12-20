var CatalogPageMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogPageMessageEvent");
  }
  constructor(callback) {
    super(callback, CatalogPageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
