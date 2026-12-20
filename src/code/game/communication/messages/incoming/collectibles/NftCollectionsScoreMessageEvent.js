var NftCollectionsScoreMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftCollectionsScoreMessageEvent");
  }
  constructor(callback) {
    super(callback, NftCollectionsScoreMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
