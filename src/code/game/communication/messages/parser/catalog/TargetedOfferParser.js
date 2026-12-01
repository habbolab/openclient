var TargetedOfferParser = class {
  static {
    __name(this, "TargetedOfferParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new TargetedOfferData().parse(e);
    return true;
  }
};
