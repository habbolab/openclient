var TreasureHuntFirstWinnerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TreasureHuntFirstWinnerMessageEvent");
  }
  constructor(e) {
    super(e, TreasureHuntFirstWinnerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
