var BonusRarePromoWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "BonusRarePromoWidget");
  }
  _container = null;
  _productType = "";
  _productClassId = -1;
  _totalCoinsForBonus = 0;
  _coinsStillRequiredToBuy = 0;
  get container() {
    return this._container;
  }
  get disposed() {
    return this._container == null;
  }
  dispose() {
    if (!this.disposed) {
      this._landingView?.roomEngine?.events.removeEventListener?.(
        RoomEngineEvent.ROOM_ENGINE_INITIALIZED,
        this.onRoomEngineInitialized,
      );
      this._landingView = null;
      this._container = null;
    }
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("bonus_rare_promo");
    if (this._container != null) {
      this._container.findChildByName("buy_button").procedure = this.onOpenCreditsPageButton;
      this._container.visible = false;
      this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
        new BonusRareInfoMessageEvent((messageEvent) => {
          this.onBonusRareInfoMessage(messageEvent);
        }),
      );
      this._landingView?.roomEngine?.events.addEventListener?.(
        RoomEngineEvent.ROOM_ENGINE_INITIALIZED,
        this.onRoomEngineInitialized,
      );
      this.requestBonusRareInfo();
    }
  }
  refresh() {
    this.requestBonusRareInfo();
  }
  productDataReady() {
    this.refreshContent();
  }
  imageReady(imageId, bitmapData) {
    this.refreshContent();
  }
  imageFailed(imageId) {}
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  requestBonusRareInfo() {
    this._landingView?.communicationManager?.connection?.send(new GetBonusRareInfoMessageComposer());
  }
  onRoomEngineInitialized = __name((event) => {
    this.refreshContent();
  }, "onRoomEngineInitialized");
  refreshContent() {
    if (this.disposed || this._container == null) return;
    this._container.visible = this._productClassId !== -1;
    let productData = this._landingView?.getProductData(this._productType, this) ?? null;
    if (productData != null) {
      let promoImage = this._container.findChildByName("promo_image");
      if (promoImage != null) {
        promoImage.assetUri = this._landingView?.getProperty("landing.view.bonus.rare.image.uri") ?? "";
      }
      this._container.findChildByName("header").caption =
        this._landingView?.localizationManager?.getLocalizationWithParams(
          "landing.view.bonus.rare.header",
          "",
          "rarename",
          productData.name,
          "amount",
          String(this._totalCoinsForBonus),
        ) ?? "";
      this._container.findChildByName("status").caption =
        this._landingView?.localizationManager?.getLocalizationWithParams(
          "landing.view.bonus.rare.status",
          "",
          "amount",
          String(this._coinsStillRequiredToBuy),
          "total",
          String(this._totalCoinsForBonus),
        ) ?? "";
      this.setProgress(this._totalCoinsForBonus - this._coinsStillRequiredToBuy, this._totalCoinsForBonus);
    }
  }
  onBonusRareInfoMessage(bonusRareInfoMessageEvent) {
    let parser = bonusRareInfoMessageEvent.getParser();
    this._productType = parser?.productType ?? "";
    this._productClassId = parser?.productClassId ?? -1;
    this._totalCoinsForBonus = parser?.totalCoinsForBonus ?? 0;
    this._coinsStillRequiredToBuy = parser?.coinsStillRequiredToBuy ?? 0;
    this.refreshContent();
  }
  onOpenCreditsPageButton = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this._landingView?.tracking?.trackGoogle("landingView", "click_bonusRarePromoOpenCreditsPage");
      this._landingView?.catalog?.openCreditsHabblet?.();
    }
  }, "onOpenCreditsPageButton");
  setProgress(current, total) {
    if (this._container == null || total <= 0) return;
    let width = this._container.findChildByName("bar_a_bkg").width;
    let barStartX = this._container.findChildByName("bar_a_bkg").x;
    let filledWidth = (current / total) * width;
    this._container.findChildByName("bar_a_c").width = filledWidth;
    this._container.findChildByName("bar_a_r").x = filledWidth + barStartX;
  }
};
