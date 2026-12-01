var ClubBuyItem = class {
  constructor(e, t) {
    this._offer = e;
    this._page = t;
    let r = this.catalog;
    let a = this.getAssetXML(this._offer.vip ? "club_buy_vip_item" : "club_buy_hc_item");
    if (r == null || a == null || ((this._window = r.windowManager.buildFromXML(a)), this._window == null)) return;
    let s = r.localization;
    s?.registerParameter("catalog.club.item.header", "months", String(this._offer.months));
    this._window.findChildByName("item_header").caption =
      s?.getLocalizationRaw("catalog.club.item.header")?.value ?? "";
    s?.registerParameter("catalog.club.price", "price", String(this._offer.priceCredits));
    this._window.findChildByName("item_price").caption = s?.getLocalizationRaw("catalog.club.price")?.value ?? "";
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
    let e = this.catalog;
    e?.showPurchaseConfirmation(this._offer, this._page.pageId, "", 1, null);
  }, "onBuy");
  getAssetXML(e) {
    return this.catalog?.assets.getAssetByName(e)?.content ?? null;
  }
};
