var PurchaseOKMessageParser = class {
  static {
    __name(this, "PurchaseOKMessageParser");
  }
  offer = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.offer = new PurchaseOKMessageOfferData(wrapper);
    return true;
  }
};
