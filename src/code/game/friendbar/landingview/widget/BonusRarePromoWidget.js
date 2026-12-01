var BonusRarePromoWidget = class {
  constructor(e) {
    this._landingView = e;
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
        new BonusRareInfoMessageEvent((e) => {
          this.onBonusRareInfoMessage(e);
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
  imageReady(e, t) {
    this.refreshContent();
  }
  imageFailed(e) {}
  set settings(e) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, e);
  }
  requestBonusRareInfo() {
    this._landingView?.communicationManager?.connection?.send(new GetBonusRareInfoMessageComposer());
  }
  onRoomEngineInitialized = __name((e) => {
    this.refreshContent();
  }, "onRoomEngineInitialized");
  refreshContent() {
    if (this.disposed || this._container == null) return;
    this._container.visible = this._productClassId !== -1;
    let e = this._landingView?.getProductData(this._productType, this) ?? null;
    if (e != null) {
      let t = this._container.findChildByName("promo_image");
      if (t != null) {
        t.assetUri = this._landingView?.getProperty("landing.view.bonus.rare.image.uri") ?? "";
      }
      this._container.findChildByName("header").caption =
        this._landingView?.localizationManager?.getLocalizationWithParams(
          "landing.view.bonus.rare.header",
          "",
          "rarename",
          e.name,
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
  onBonusRareInfoMessage(e) {
    let t = e.getParser();
    this._productType = t?.productType ?? "";
    this._productClassId = t?.productClassId ?? -1;
    this._totalCoinsForBonus = t?.totalCoinsForBonus ?? 0;
    this._coinsStillRequiredToBuy = t?.coinsStillRequiredToBuy ?? 0;
    this.refreshContent();
  }
  onOpenCreditsPageButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._landingView?.tracking?.trackGoogle("landingView", "click_bonusRarePromoOpenCreditsPage");
      this._landingView?.catalog?.openCreditsHabblet?.();
    }
  }, "onOpenCreditsPageButton");
  setProgress(e, t) {
    if (this._container == null || t <= 0) return;
    let r = this._container.findChildByName("bar_a_bkg").width;
    let a = this._container.findChildByName("bar_a_bkg").x;
    let s = (e / t) * r;
    this._container.findChildByName("bar_a_c").width = s;
    this._container.findChildByName("bar_a_r").x = s + a;
  }
};
