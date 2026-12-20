var TargetedOfferParser = class {
  static {
    __name(this, "TargetedOfferParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new TargetedOfferData().parse(wrapper);
    return true;
  }
};
