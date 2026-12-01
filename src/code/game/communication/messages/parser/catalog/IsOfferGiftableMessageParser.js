var IsOfferGiftableMessageParser = class {
  static {
    __name(this, "IsOfferGiftableMessageParser");
  }
  offerId = 0;
  isGiftable = false;
  flush() {
    return true;
  }
  parse(e) {
    this.offerId = e.readInteger();
    this.isGiftable = e.readBoolean();
    return true;
  }
};
