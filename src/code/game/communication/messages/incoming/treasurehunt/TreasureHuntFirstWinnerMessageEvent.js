var TreasureHuntFirstWinnerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TreasureHuntFirstWinnerMessageEvent");
  }
  constructor(callback) {
    super(callback, TreasureHuntFirstWinnerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
