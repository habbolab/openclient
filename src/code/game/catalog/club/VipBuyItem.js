var VipBuyItem = class {
  constructor(offer, catalog, trackingCategory) {
    this._offer = offer;
    this._catalog = catalog;
    this._trackingCategory = trackingCategory;
    this._window = this._catalog.utils.createWindow("vip_buy_item");
    if (this._window == null) return;
    let localization = this._catalog.localization;
    let headerCaption = "-";
    if (this._offer.months > 0) {
      localization?.registerParameter("catalog.vip.item.header.months", "num_months", String(this._offer.months));
      headerCaption = localization?.getLocalizationRaw("catalog.vip.item.header.months")?.value ?? headerCaption;
    } else {
      localization?.registerParameter("catalog.vip.item.header.days", "num_days", String(this._offer.extraDays));
      headerCaption = localization?.getLocalizationRaw("catalog.vip.item.header.days")?.value ?? headerCaption;
    }
    this._window.findChildByName("item_header").caption = headerCaption;
    this._catalog.utils.showPriceInContainer(this._window.findChildByName("item_price"), this._offer);
    this._window.findChildByName("item_buy")?.addEventListener(WindowMouseEvent.CLICK, this.onBuy);
    let itemGift = this._window.findChildByName("item_gift");
    if (this._offer.giftable) {
      itemGift?.addEventListener(WindowMouseEvent.CLICK, this.onGift);
    } else {
      if (itemGift != null) {
        itemGift.visible = false;
      }
    }
  }
  static {
    __name(this, "VipBuyItem");
  }
  _window = null;
  _disposed = false;
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  onBuy = __name(() => {
    this._catalog.purchaseWillBeGift(false);
    this._catalog.showPurchaseConfirmation(this._offer, this._offer.page?.pageId ?? -1, "", 1, null);
  }, "onBuy");
  onGift = __name(() => {
    this._catalog.purchaseWillBeGift(true);
    this._catalog.showPurchaseConfirmation(this._offer, this._offer.page?.pageId ?? -1, "", 1, null);
  }, "onGift");
};
