var NftTransferFeeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftTransferFeeMessageEvent");
  }
  constructor(e) {
    super(e, NftTransferFeeMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
