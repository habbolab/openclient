var ClubGiftSelectedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ClubGiftSelectedEvent");
  }
  constructor(e) {
    super(e, ClubGiftSelectedParser);
  }
  getParser() {
    return this._parser;
  }
};
