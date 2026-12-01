var ClubGiftInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ClubGiftInfoEvent");
  }
  constructor(e) {
    super(e, ClubGiftInfoParser);
  }
  getParser() {
    return this._parser;
  }
};
