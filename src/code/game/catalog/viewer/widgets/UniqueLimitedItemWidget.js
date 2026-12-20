var UniqueLimitedItemWidget = class UniqueLimitedItemWidget extends CatalogWidget {
  constructor(widgetWindow, catalog) {
    super(widgetWindow);
    this._catalog = catalog;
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
    let uniqueItemOverlayContainer = this.window?.findChildByName("unique_item_overlay_container");
    this._overlayWidget = uniqueItemOverlayContainer?.widget;
    if (this.window != null) {
      this.window.visible = false;
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.PRODUCT_OFFER_UPDATED, this.onOfferUpdated);
    this._supplyLeftTimer = new Timer(UniqueLimitedItemWidget.SUPPLY_REFRESH_PERIOD_MS);
    this._supplyLeftTimer.addEventListener(TimerEvent.TIMER, this.onSupplyLeftTimer);
    return true;
  }
  onSelectProduct = __name((event) => {
    this._limitedOffer = event.offer;
    this.update(event.offer, true);
  }, "onSelectProduct");
  onOfferUpdated = __name((event) => {
    this._limitedOffer = event.offer;
    this.update(event.offer);
  }, "onOfferUpdated");
  update(unknownIHabboCatalog1, requestOffer = false) {
    if (
      unknownIHabboCatalog1.pricingModel === Offer.PRICING_MODEL_SINGLE &&
      unknownIHabboCatalog1.product?.isUniqueLimitedItem
    ) {
      if (this._overlayWidget != null && unknownIHabboCatalog1.product != null) {
        this._overlayWidget.supplyLeft = unknownIHabboCatalog1.product.uniqueLimitedItemsLeft;
        this._overlayWidget.seriesSize = unknownIHabboCatalog1.product.uniqueLimitedItemSeriesSize;
      }
      if (this.window != null) {
        this.window.visible = true;
      }
      if (requestOffer) {
        this._catalog?.sendGetProductOffer(unknownIHabboCatalog1.offerId);
      }
      this._supplyLeftTimer?.start();
      return;
    }
    if (this.window != null) {
      this.window.visible = false;
    }
    this._supplyLeftTimer?.stop();
  }
  onSupplyLeftTimer = __name((event) => {
    if (this.window?.visible && this._limitedOffer != null) {
      this.update(this._limitedOffer, true);
    }
  }, "onSupplyLeftTimer");
};
