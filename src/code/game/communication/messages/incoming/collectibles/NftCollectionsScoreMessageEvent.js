var NftCollectionsScoreMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftCollectionsScoreMessageEvent");
  }
  constructor(e) {
    super(e, NftCollectionsScoreMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
