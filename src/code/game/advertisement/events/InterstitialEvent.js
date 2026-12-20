var InterstitialEvent = class extends FlashEvent {
  constructor(type, status = "", bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._status = status;
  }
  static {
    __name(this, "InterstitialEvent");
  }
  static INTERSTITIAL_COMPLETE = "AE_INTERSTITIAL_COMPLETE";
  static INTERSTITIAL_NOT_SHOWN = "AE_INTERSTITIAL_NOT_SHOWN";
  static INTERSTITIAL_SHOW = "AE_INTERSTITIAL_SHOW";
  get status() {
    return this._status;
  }
};
