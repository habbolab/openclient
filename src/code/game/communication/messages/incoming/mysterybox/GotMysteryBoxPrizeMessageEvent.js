var GotMysteryBoxPrizeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GotMysteryBoxPrizeMessageEvent");
  }
  constructor(e) {
    super(e, GotMysteryBoxPrizeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
