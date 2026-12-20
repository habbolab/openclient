var HabboClubOffersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboClubOffersMessageEvent");
  }
  constructor(callback) {
    super(callback, HabboClubOffersMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
