var InterstitialMessageParser = class {
  static {
    __name(this, "InterstitialMessageParser");
  }
  canShowInterstitial = false;
  flush() {
    this.canShowInterstitial = false;
    return true;
  }
  parse(wrapper) {
    this.canShowInterstitial = wrapper.readBoolean();
    return true;
  }
};
