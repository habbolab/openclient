var IsOfferGiftableMessageParser = class {
  static {
    __name(this, "IsOfferGiftableMessageParser");
  }
  offerId = 0;
  isGiftable = false;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.offerId = wrapper.readInteger();
    this.isGiftable = wrapper.readBoolean();
    return true;
  }
};
