var NftTransferAssetsResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftTransferAssetsResultMessageEvent");
  }
  constructor(callback) {
    super(callback, NftTransferAssetsResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
