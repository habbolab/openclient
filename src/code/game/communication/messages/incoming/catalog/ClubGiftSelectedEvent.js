var ClubGiftSelectedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ClubGiftSelectedEvent");
  }
  constructor(callback) {
    super(callback, ClubGiftSelectedParser);
  }
  getParser() {
    return this._parser;
  }
};
