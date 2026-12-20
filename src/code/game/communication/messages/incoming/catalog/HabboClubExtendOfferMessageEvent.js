var HabboClubExtendOfferMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboClubExtendOfferMessageEvent");
  }
  constructor(callback) {
    super(callback, HabboClubExtendOfferMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
