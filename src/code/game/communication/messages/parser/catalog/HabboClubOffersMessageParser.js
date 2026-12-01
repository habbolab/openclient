var HabboClubOffersMessageParser = class {
  static {
    __name(this, "HabboClubOffersMessageParser");
  }
  offers = [];
  source = 0;
  flush() {
    this.offers = [];
    return true;
  }
  parse(e) {
    this.offers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.offers.push(new ClubOfferData(e));
    this.source = e.readInteger();
    return true;
  }
};
