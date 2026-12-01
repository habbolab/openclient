var InterstitialMessageParser = class {
  static {
    __name(this, "InterstitialMessageParser");
  }
  canShowInterstitial = false;
  flush() {
    this.canShowInterstitial = false;
    return true;
  }
  parse(e) {
    this.canShowInterstitial = e.readBoolean();
    return true;
  }
};
