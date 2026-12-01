var NftCollectionsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftCollectionsMessageEvent");
  }
  constructor(e) {
    super(e, NftCollectionsMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
