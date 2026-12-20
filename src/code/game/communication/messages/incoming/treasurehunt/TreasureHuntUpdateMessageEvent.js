var TreasureHuntUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TreasureHuntUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, TreasureHuntUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
