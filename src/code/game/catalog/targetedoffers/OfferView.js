var OfferView = class {
  constructor(controller, offer) {
    this._controller = controller;
    this._offer = offer;
  }
  static {
    __name(this, "OfferView");
  }
  _window = null;
  _periodicUpdateTimer = null;
  _disposed = false;
  _timeLeftText = "";
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._periodicUpdateTimer != null) {
        this._periodicUpdateTimer.stop();
        this._periodicUpdateTimer.removeEventListener(TimerEvent.TIMER, this.onUpdateTimer);
        this._periodicUpdateTimer = null;
      }
      this._window?.dispose();
      this._window = null;
    }
  }
  startUpdateTimer() {
    this._periodicUpdateTimer = new Timer(1e3);
    this._periodicUpdateTimer.addEventListener(TimerEvent.TIMER, this.onUpdateTimer);
    this._periodicUpdateTimer.start();
    this.updateRemainingTime();
  }
  updateRemainingTime() {
    if (this._offer != null) {
      this.setTimeLeft(
        OfferTimeFormatter.getStringFromSeconds(
          this._controller?.catalog.localization ?? null,
          this._offer.getSecondsRemaining(),
        ),
      );
      if (this._offer.getSecondsRemaining() === 0) {
        this._controller?.destroyView();
      }
    }
  }
  setTimeLeft(timeLeft) {
    let textTimeLeft = this._window?.findChildByName("txt_time_left");
    if (textTimeLeft != null) {
      textTimeLeft.text = this._timeLeftText !== "" ? this._timeLeftText.replace("%timeleft%", timeLeft) : timeLeft;
    }
  }
  getLocalization(key, fallback = null) {
    let text = this._controller?.catalog.localization?.getLocalization(key, fallback ?? key) ?? fallback ?? key;
    if (this._offer != null) {
      text = text.replace("%itemsleft%", String(this._offer.purchaseLimit));
    }
    return text;
  }
  onUpdateTimer = __name((event) => {
    this.updateRemainingTime();
  }, "onUpdateTimer");
};
