var NextLimitedRareCountdownWidget = class NextLimitedRareCountdownWidget {
  constructor(e) {
    this._landingView = e;
  }
  static {
    __name(this, "NextLimitedRareCountdownWidget");
  }
  static REFRESH_PERIOD_IN_MILLIS = 30 * 1e3;
  _container = null;
  _appearsInSeconds = 0;
  _pageId = -1;
  _offerId = -1;
  _productType = "";
  _lastRequestTime = null;
  _modeSwitchTimer = null;
  get container() {
    return this._container;
  }
  get disposed() {
    return this._container == null;
  }
  dispose() {
    if (!this.disposed) {
      this._modeSwitchTimer?.stop();
      this._modeSwitchTimer = null;
      this._landingView = null;
      this._container = null;
    }
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("next_ltd_available");
    if (this._container != null) {
      this._container.findChildByName("get").procedure = this.onOpenCatalogButton;
      this._container.findChildByName("catalogue_button").procedure = this.onOpenCatalogButton;
      this._container.visible = false;
      this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
        new LimitedOfferAppearingNextMessageEvent((e) => {
          this.onLimitedOfferAppearingNextMessage(e);
        }),
      );
      this.requestLimitedOfferAppearingNextMessage(null);
    }
  }
  refresh() {
    if (
      this._lastRequestTime == null ||
      this._lastRequestTime.getTime() + NextLimitedRareCountdownWidget.REFRESH_PERIOD_IN_MILLIS < Date.now()
    ) {
      this.requestLimitedOfferAppearingNextMessage(null);
      this._lastRequestTime = new Date();
    }
  }
  productDataReady() {
    this.refreshContent();
  }
  set settings(e) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, e);
  }
  requestLimitedOfferAppearingNextMessage = __name((e) => {
    if (!(this._landingView?.getBoolean("next.limited.rare.countdown.widget.disabled") ?? false)) {
      this._landingView?.communicationManager?.connection.send(new GetLimitedOfferAppearingNextComposer());
    }
  }, "requestLimitedOfferAppearingNextMessage");
  refreshContent() {
    if (this.disposed || this._container == null) return;
    let e = this._landingView?.getProductData(this._productType, this) ?? null;
    if (e != null) {
      this._container.findChildByName("get").caption = e.name;
    }
    if (this._pageId >= 0) {
      this._container.visible = true;
      this._container.findChildByName("get").visible = true;
      this._container.findChildByName("countdown").visible = false;
    } else {
      if (this._appearsInSeconds > 0) {
        this._container.visible = true;
        this._container.findChildByName("get").visible = false;
        this._container.findChildByName("countdown").visible = true;
      } else {
        this._container.visible = false;
      }
    }
    this.refreshTimer();
  }
  refreshTimer() {
    let t = this._container?.findChildByName("countdown")?.widget;
    if (t != null) {
      t.seconds = this._appearsInSeconds;
      t.running = true;
    }
  }
  setModeSwitchTimer(e) {
    if (!(e <= 0)) {
      this._modeSwitchTimer?.stop();
      this._modeSwitchTimer = new Timer((e + 1) * 1e3, 1);
      this._modeSwitchTimer.addEventListener(TimerEvent.TIMER, this.requestLimitedOfferAppearingNextMessage);
      this._modeSwitchTimer.start();
    }
  }
  onLimitedOfferAppearingNextMessage(e) {
    let t = e.getParser();
    this._appearsInSeconds = t?.appearsInSeconds ?? 0;
    this._pageId = t?.pageId ?? -1;
    this._offerId = t?.offerId ?? -1;
    this._productType = t?.productType ?? "";
    this.refreshContent();
    this.setModeSwitchTimer(this._appearsInSeconds);
  }
  onOpenCatalogButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._pageId >= 0) {
      this._landingView?.catalog?.openCatalogPageById(this._pageId, this._offerId, CatalogType.NORMAL);
      this._landingView?.tracking?.trackGoogle("landingView", "click_goToNextLimitedCatalogPage");
    }
  }, "onOpenCatalogButton");
};
