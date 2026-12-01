var TreasureHuntUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TreasureHuntUpdateMessageEvent");
  }
  constructor(e) {
    super(e, TreasureHuntUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
