var HabboClubOffersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboClubOffersMessageEvent");
  }
  constructor(e) {
    super(e, HabboClubOffersMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
