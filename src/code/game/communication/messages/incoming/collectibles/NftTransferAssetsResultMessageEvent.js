var NftTransferAssetsResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftTransferAssetsResultMessageEvent");
  }
  constructor(e) {
    super(e, NftTransferAssetsResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
