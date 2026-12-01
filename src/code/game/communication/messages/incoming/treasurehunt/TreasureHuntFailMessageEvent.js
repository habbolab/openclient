var TreasureHuntFailMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TreasureHuntFailMessageEvent");
  }
  constructor(e) {
    super(e, TreasureHuntFailMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
