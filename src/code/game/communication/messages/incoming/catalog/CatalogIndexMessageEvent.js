var CatalogIndexMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CatalogIndexMessageEvent");
  }
  constructor(callback) {
    super(callback, CatalogIndexMessageParser);
  }
  getParser() {
    return this._parser;
  }
  get root() {
    return this.getParser().root;
  }
  get newAdditionsAvailable() {
    return this.getParser().newAdditionsAvailable;
  }
  get catalogType() {
    return this.getParser().catalogType;
  }
};
