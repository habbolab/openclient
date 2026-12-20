var RedeemNftLootBoxStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RedeemNftLootBoxStateMessageEvent");
  }
  constructor(callback) {
    super(callback, RedeemNftLootBoxStateMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
