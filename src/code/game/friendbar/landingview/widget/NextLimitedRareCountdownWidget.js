var NextLimitedRareCountdownWidget = class NextLimitedRareCountdownWidget {
  constructor(landingView) {
    this._landingView = landingView;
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
        new LimitedOfferAppearingNextMessageEvent((event) => {
          this.onLimitedOfferAppearingNextMessage(event);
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
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  requestLimitedOfferAppearingNextMessage = __name((event) => {
    if (!(this._landingView?.getBoolean("next.limited.rare.countdown.widget.disabled") ?? false)) {
      this._landingView?.communicationManager?.connection.send(new GetLimitedOfferAppearingNextComposer());
    }
  }, "requestLimitedOfferAppearingNextMessage");
  refreshContent() {
    if (this.disposed || this._container == null) return;
    let productData = this._landingView?.getProductData(this._productType, this) ?? null;
    if (productData != null) {
      this._container.findChildByName("get").caption = productData.name;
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
    let widget = this._container?.findChildByName("countdown")?.widget;
    if (widget != null) {
      widget.seconds = this._appearsInSeconds;
      widget.running = true;
    }
  }
  setModeSwitchTimer(seconds) {
    if (!(seconds <= 0)) {
      this._modeSwitchTimer?.stop();
      this._modeSwitchTimer = new Timer((seconds + 1) * 1e3, 1);
      this._modeSwitchTimer.addEventListener(TimerEvent.TIMER, this.requestLimitedOfferAppearingNextMessage);
      this._modeSwitchTimer.start();
    }
  }
  onLimitedOfferAppearingNextMessage(limitedOfferAppearingNextMessageEvent) {
    let parser = limitedOfferAppearingNextMessageEvent.getParser();
    this._appearsInSeconds = parser?.appearsInSeconds ?? 0;
    this._pageId = parser?.pageId ?? -1;
    this._offerId = parser?.offerId ?? -1;
    this._productType = parser?.productType ?? "";
    this.refreshContent();
    this.setModeSwitchTimer(this._appearsInSeconds);
  }
  onOpenCatalogButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._pageId >= 0) {
      this._landingView?.catalog?.openCatalogPageById(this._pageId, this._offerId, CatalogType.NORMAL);
      this._landingView?.tracking?.trackGoogle("landingView", "click_goToNextLimitedCatalogPage");
    }
  }, "onOpenCatalogButton");
};
