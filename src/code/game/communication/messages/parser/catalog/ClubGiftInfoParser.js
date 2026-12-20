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
  parse(wrapper) {
    this.daysUntilNextGift = wrapper.readInteger();
    this.giftsAvailable = wrapper.readInteger();
    this.offers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.offers.push(new CatalogPageMessageOfferData(wrapper));
    this.giftData = new HabboMap();
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let clubGiftData = new ClubGiftData(wrapper);
      this.giftData.add(clubGiftData.offerId, clubGiftData);
    }
    return true;
  }
};
