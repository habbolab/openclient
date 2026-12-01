var ClubGiftInfoParser = class {
  static {
    __name(this, "ClubGiftInfoParser");
  }
  daysUntilNextGift = 0;
  giftsAvailable = 0;
  offers = [];
  giftData = null;
  flush() {
    if (this.giftData) {
      this.giftData.dispose();
      this.giftData = null;
    }
    this.offers = [];
    return true;
  }
  parse(e) {
    this.daysUntilNextGift = e.readInteger();
    this.giftsAvailable = e.readInteger();
    this.offers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.offers.push(new CatalogPageMessageOfferData(e));
    this.giftData = new HabboMap();
    t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new ClubGiftData(e);
      this.giftData.add(a.offerId, a);
    }
    return true;
  }
};
