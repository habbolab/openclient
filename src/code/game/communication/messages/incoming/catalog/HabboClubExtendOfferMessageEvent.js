var HabboClubExtendOfferMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboClubExtendOfferMessageEvent");
  }
  constructor(e) {
    super(e, HabboClubExtendOfferMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
