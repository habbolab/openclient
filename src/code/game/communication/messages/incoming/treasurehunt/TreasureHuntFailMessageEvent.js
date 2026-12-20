var TreasureHuntFailMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TreasureHuntFailMessageEvent");
  }
  constructor(callback) {
    super(callback, TreasureHuntFailMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
