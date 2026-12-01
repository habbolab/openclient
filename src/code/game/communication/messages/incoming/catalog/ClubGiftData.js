var ClubGiftData = class {
  static {
    __name(this, "ClubGiftData");
  }
  offerId;
  isVip;
  daysRequired;
  isSelectable;
  constructor(e) {
    this.offerId = e.readInteger();
    this.isVip = e.readBoolean();
    this.daysRequired = e.readInteger();
    this.isSelectable = e.readBoolean();
  }
};
