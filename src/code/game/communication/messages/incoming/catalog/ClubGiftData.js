var ClubGiftData = class {
  static {
    __name(this, "ClubGiftData");
  }
  offerId;
  isVip;
  daysRequired;
  isSelectable;
  constructor(wrapper) {
    this.offerId = wrapper.readInteger();
    this.isVip = wrapper.readBoolean();
    this.daysRequired = wrapper.readInteger();
    this.isSelectable = wrapper.readBoolean();
  }
};
