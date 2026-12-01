var UniqueLimitedItemWidget = class UniqueLimitedItemWidget extends CatalogWidget {
  constructor(r, t) {
    super(r);
    this._catalog = t;
  }
  static {
    __name(this, "UniqueLimitedItemWidget");
  }
  static SUPPLY_REFRESH_PERIOD_MS = 2e4;
  _limitedOffer = null;
  _supplyLeftTimer = null;
  _overlayWidget = null;
  dispose() {
    if (!this.disposed) {
      this._supplyLeftTimer?.stop();
      this._supplyLeftTimer?.removeEventListener?.(TimerEvent.TIMER, this.onSupplyLeftTimer);
      // patch 021-limited-widget-dispose
      if (this.window != null && !this.window.disposed) {
        this.window.visible = false;
        // end patch 021-limited-widget-dispose
      }
      this._catalog = null;
      this._limitedOffer = null;
      this._overlayWidget?.dispose();
      this._overlayWidget = null;
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.PRODUCT_OFFER_UPDATED, this.onOfferUpdated);
    }
    this._supplyLeftTimer = null;
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    let r = this.window?.findChildByName("unique_item_overlay_container");
    this._overlayWidget = r?.widget;
    if (this.window != null) {
      this.window.visible = false;
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.PRODUCT_OFFER_UPDATED, this.onOfferUpdated);
    this._supplyLeftTimer = new Timer(UniqueLimitedItemWidget.SUPPLY_REFRESH_PERIOD_MS);
    this._supplyLeftTimer.addEventListener(TimerEvent.TIMER, this.onSupplyLeftTimer);
    return true;
  }
  onSelectProduct = __name((r) => {
    this._limitedOffer = r.offer;
    this.update(r.offer, true);
  }, "onSelectProduct");
  onOfferUpdated = __name((r) => {
    this._limitedOffer = r.offer;
    this.update(r.offer);
  }, "onOfferUpdated");
  update(r, t = false) {
    if (r.pricingModel === Offer.PRICING_MODEL_SINGLE && r.product?.isUniqueLimitedItem) {
      if (this._overlayWidget != null && r.product != null) {
        this._overlayWidget.supplyLeft = r.product.uniqueLimitedItemsLeft;
        this._overlayWidget.seriesSize = r.product.uniqueLimitedItemSeriesSize;
      }
      if (this.window != null) {
        this.window.visible = true;
      }
      if (t) {
        this._catalog?.sendGetProductOffer(r.offerId);
      }
      this._supplyLeftTimer?.start();
      return;
    }
    if (this.window != null) {
      this.window.visible = false;
    }
    this._supplyLeftTimer?.stop();
  }
  onSupplyLeftTimer = __name((r) => {
    if (this.window?.visible && this._limitedOffer != null) {
      this.update(this._limitedOffer, true);
    }
  }, "onSupplyLeftTimer");
};
