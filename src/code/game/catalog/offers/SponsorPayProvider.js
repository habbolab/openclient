var SponsorPayProvider = class SponsorPayProvider {
  constructor(offerCenter) {
    this._offerCenter = offerCenter;
    if (this.enabled) {
      ExternalInterface.addCallback(SponsorPayProvider.LOADED_CALLBACK, this.sponsorPayLoaded);
      ExternalInterface.addCallback(SponsorPayProvider.ON_START_CALLBACK, this.sponsorPayOnStart);
      ExternalInterface.addCallback(SponsorPayProvider.NO_OFFERS_CALLBACK, this.sponsorPayNoOffers);
      ExternalInterface.addCallback(SponsorPayProvider.ON_CLOSE_CALLBACK, this.sponsorPayOnClose);
      ExternalInterface.addCallback(SponsorPayProvider.ON_CONVERSION_CALLBACK, this.sponsorPayOnConversion);
      this._resetTimer = new Timer(SponsorPayProvider.RESET_DELAY_MS, 1);
      this._resetTimer.addEventListener(TimerEvent.TIMER, this.onResetTimer);
    }
  }
  static {
    __name(this, "SponsorPayProvider");
  }
  static LOADED_CALLBACK = "sponsorPayLoaded";
  static ON_START_CALLBACK = "sponsorPayOnStart";
  static NO_OFFERS_CALLBACK = "sponsorPayNoOffers";
  static ON_CLOSE_CALLBACK = "sponsorPayOnClose";
  static ON_CONVERSION_CALLBACK = "sponsorPayOnConversion";
  static LOAD_INTEGRATION_CALL = "SponsorPay.loadIntegration";
  static SHOW_VIDEO_FUNCTION = "SponsorPay.showVideo";
  static BACKGROUND_LOAD_FUNCTION = "SponsorPay.backgroundLoad";
  static RESET_DELAY_MS = 15e4;
  _disposed = false;
  _integrationLoaded = false;
  _available = false;
  _showingPopup = false;
  _resetTimer = null;
  get disposed() {
    return this._disposed;
  }
  get videoAvailable() {
    return this._available;
  }
  get showingPopup() {
    return this._showingPopup;
  }
  get enabled() {
    return this.appId !== "" && ExternalInterface.available;
  }
  dispose() {
    if (!this._disposed) {
      if (ExternalInterface.available) {
        ExternalInterface.addCallback(SponsorPayProvider.LOADED_CALLBACK, null);
        ExternalInterface.addCallback(SponsorPayProvider.ON_START_CALLBACK, null);
        ExternalInterface.addCallback(SponsorPayProvider.NO_OFFERS_CALLBACK, null);
        ExternalInterface.addCallback(SponsorPayProvider.ON_CLOSE_CALLBACK, null);
        ExternalInterface.addCallback(SponsorPayProvider.ON_CONVERSION_CALLBACK, null);
      }
      if (this._resetTimer != null) {
        this._resetTimer.removeEventListener(TimerEvent.TIMER, this.onResetTimer);
        this._resetTimer.stop();
        this._resetTimer = null;
      }
      this._offerCenter = null;
      this._disposed = true;
    }
  }
  load() {
    if (this._integrationLoaded) {
      this.sponsorPayLoaded();
      return;
    }
    if (this.enabled)
      try {
        ExternalInterface.call(SponsorPayProvider.LOAD_INTEGRATION_CALL, this.appId);
        this._integrationLoaded = true;
      } catch {}
  }
  showVideo() {
    if (this._integrationLoaded && this.enabled)
      try {
        ExternalInterface.call(SponsorPayProvider.SHOW_VIDEO_FUNCTION);
        this._showingPopup = true;
        this._resetTimer?.reset();
        this._resetTimer?.start();
        this.updateVideoStatus();
      } catch {}
  }
  get appId() {
    return this._offerCenter?.configuration.getProperty("offers.sponsorpay.appid") ?? "";
  }
  onResetTimer = __name(() => {
    this.sponsorPayOnClose();
  }, "onResetTimer");
  sponsorPayLoaded = __name(() => {
    if (!this._showingPopup) {
      this._available = false;
      try {
        if (ExternalInterface.available) {
          ExternalInterface.call(SponsorPayProvider.BACKGROUND_LOAD_FUNCTION);
        }
      } catch {}
    }
  }, "sponsorPayLoaded");
  sponsorPayOnStart = __name((unused) => {
    this._available = true;
    this.updateVideoStatus();
  }, "sponsorPayOnStart");
  sponsorPayNoOffers = __name(() => {
    this._available = false;
    this.updateVideoStatus();
  }, "sponsorPayNoOffers");
  sponsorPayOnClose = __name(() => {
    this._showingPopup = false;
    this._resetTimer?.stop();
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call(SponsorPayProvider.BACKGROUND_LOAD_FUNCTION);
      }
    } catch {
    } finally {
      this.updateVideoStatus();
    }
  }, "sponsorPayOnClose");
  sponsorPayOnConversion = __name(() => {
    this._offerCenter?.showSuccess();
  }, "sponsorPayOnConversion");
  updateVideoStatus() {
    this._offerCenter?.updateVideoStatus();
  }
};
