var ClubBuyItem = class {
  constructor(offer, page) {
    this._offer = offer;
    this._page = page;
    let catalog = this.catalog;
    let assetXML = this.getAssetXML(this._offer.vip ? "club_buy_vip_item" : "club_buy_hc_item");
    if (
      catalog == null ||
      assetXML == null ||
      ((this._window = catalog.windowManager.buildFromXML(assetXML)), this._window == null)
    )
      return;
    let localization = catalog.localization;
    localization?.registerParameter("catalog.club.item.header", "months", String(this._offer.months));
    this._window.findChildByName("item_header").caption =
      localization?.getLocalizationRaw("catalog.club.item.header")?.value ?? "";
    localization?.registerParameter("catalog.club.price", "price", String(this._offer.priceCredits));
    this._window.findChildByName("item_price").caption =
      localization?.getLocalizationRaw("catalog.club.price")?.value ?? "";
    this._window.findChildByName("item_buy")?.addEventListener(WindowMouseEvent.CLICK, this.onBuy);
  }
  static {
    __name(this, "ClubBuyItem");
  }
  _window = null;
  dispose() {
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  get catalog() {
    return this._page.viewer.catalog;
  }
  onBuy = __name(() => {
    let catalog = this.catalog;
    catalog?.showPurchaseConfirmation(this._offer, this._page.pageId, "", 1, null);
  }, "onBuy");
  getAssetXML(assetName) {
    return this.catalog?.assets.getAssetByName(assetName)?.content ?? null;
  }
};
