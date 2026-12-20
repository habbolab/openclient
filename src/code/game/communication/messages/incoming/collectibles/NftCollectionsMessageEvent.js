var NftCollectionsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftCollectionsMessageEvent");
  }
  constructor(callback) {
    super(callback, NftCollectionsMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
