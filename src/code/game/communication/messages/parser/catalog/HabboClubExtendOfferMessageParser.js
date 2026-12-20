var HabboClubExtendOfferMessageParser = class {
  static {
    __name(this, "HabboClubExtendOfferMessageParser");
  }
  _offer = null;
  flush() {
    this._offer = null;
    return true;
  }
  parse(wrapper) {
    this._offer = new ClubOfferExtendData(wrapper);
    return true;
  }
  offer() {
    return this._offer;
  }
};
