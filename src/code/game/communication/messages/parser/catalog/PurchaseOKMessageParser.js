var PurchaseOKMessageParser = class {
  static {
    __name(this, "PurchaseOKMessageParser");
  }
  offer = null;
  flush() {
    return true;
  }
  parse(e) {
    this.offer = new PurchaseOKMessageOfferData(e);
    return true;
  }
};
