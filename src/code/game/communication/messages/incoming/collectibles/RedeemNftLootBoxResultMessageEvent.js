var RedeemNftLootBoxResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RedeemNftLootBoxResultMessageEvent");
  }
  constructor(e) {
    super(e, RedeemNftLootBoxResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
