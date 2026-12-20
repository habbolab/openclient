var ClubGiftInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ClubGiftInfoEvent");
  }
  constructor(callback) {
    super(callback, ClubGiftInfoParser);
  }
  getParser() {
    return this._parser;
  }
};
