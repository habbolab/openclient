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
  parse(wrapper) {
    this.offers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.offers.push(new ClubOfferData(wrapper));
    this.source = wrapper.readInteger();
    return true;
  }
};
