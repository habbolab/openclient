var VipBuyItem = class {
  constructor(e, t, r) {
    this._offer = e;
    this._catalog = t;
    this._trackingCategory = r;
    this._window = this._catalog.utils.createWindow("vip_buy_item");
    if (this._window == null) return;
    let a = this._catalog.localization;
<<<<<<< ours
    let headerText = "-";
||||||| old release
    let s = "-";
=======
    let n = "-";
>>>>>>> new release
    if (this._offer.months > 0) {
      a?.registerParameter("catalog.vip.item.header.months", "num_months", String(this._offer.months));
<<<<<<< ours
      headerText = a?.getLocalizationRaw("catalog.vip.item.header.months")?.value ?? headerText;
||||||| old release
      s = a?.getLocalizationRaw("catalog.vip.item.header.months")?.value ?? s;
=======
      n = a?.getLocalizationRaw("catalog.vip.item.header.months")?.value ?? n;
>>>>>>> new release
    } else {
      a?.registerParameter("catalog.vip.item.header.days", "num_days", String(this._offer.extraDays));
<<<<<<< ours
      headerText = a?.getLocalizationRaw("catalog.vip.item.header.days")?.value ?? headerText;
||||||| old release
      s = a?.getLocalizationRaw("catalog.vip.item.header.days")?.value ?? s;
=======
      n = a?.getLocalizationRaw("catalog.vip.item.header.days")?.value ?? n;
>>>>>>> new release
    }
<<<<<<< ours
    this._window.findChildByName("item_header").caption = headerText;
||||||| old release
    this._window.findChildByName("item_header").caption = s;
=======
    this._window.findChildByName("item_header").caption = n;
>>>>>>> new release
    this._catalog.utils.showPriceInContainer(this._window.findChildByName("item_price"), this._offer);
    this._window.findChildByName("item_buy")?.addEventListener(WindowMouseEvent.CLICK, this.onBuy);
    let o = this._window.findChildByName("item_gift");
    if (this._offer.giftable) {
      o?.addEventListener(WindowMouseEvent.CLICK, this.onGift);
    } else {
      if (o != null) {
        o.visible = false;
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
