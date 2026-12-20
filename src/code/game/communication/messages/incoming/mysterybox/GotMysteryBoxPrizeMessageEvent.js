var GotMysteryBoxPrizeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GotMysteryBoxPrizeMessageEvent");
  }
  constructor(callback) {
    super(callback, GotMysteryBoxPrizeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
