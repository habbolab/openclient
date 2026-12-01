var RedeemNftLootBoxStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RedeemNftLootBoxStateMessageEvent");
  }
  constructor(e) {
    super(e, RedeemNftLootBoxStateMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
