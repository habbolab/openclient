var NftTransferFeeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftTransferFeeMessageEvent");
  }
  constructor(callback) {
    super(callback, NftTransferFeeMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
