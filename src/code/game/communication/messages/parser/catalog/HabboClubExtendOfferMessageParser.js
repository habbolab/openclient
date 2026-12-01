var HabboClubExtendOfferMessageParser = class {
  static {
    __name(this, "HabboClubExtendOfferMessageParser");
  }
  _offer = null;
  flush() {
    this._offer = null;
    return true;
  }
  parse(e) {
    this._offer = new ClubOfferExtendData(e);
    return true;
  }
  offer() {
    return this._offer;
  }
};
