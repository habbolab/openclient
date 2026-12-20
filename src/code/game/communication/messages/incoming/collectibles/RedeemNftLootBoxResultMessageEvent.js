var RedeemNftLootBoxResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RedeemNftLootBoxResultMessageEvent");
  }
  constructor(callback) {
    super(callback, RedeemNftLootBoxResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
