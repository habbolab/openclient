var TotalPriceWidget = class TotalPriceWidget extends CatalogWidget {
  constructor(widgetWindow, catalog) {
    super(widgetWindow);
    this._catalog = catalog;
  }
  static {
    __name(this, "TotalPriceWidget");
  }
  static ELEMENT_TOTAL_PRICE_CONTAINER = "totalprice_container";
  static ELEMENT_PLUS = "plus";
  static ELEMENT_AMOUNT_TEXT_LEFT = "amount_text_left";
  static ELEMENT_AMOUNT_TEXT_RIGHT = "amount_text_right";
  static ELEMENT_TOTAL_LEFT = "total_left";
  static ELEMENT_TOTAL_RIGHT = "total_right";
  static ELEMENT_CURRENCY_INDICATOR_BITMAP_LEFT = "currency_indicator_bitmap_left";
  static ELEMENT_CURRENCY_INDICATOR_BITMAP_RIGHT = "currency_indicator_bitmap_right";
  _offerPriceInCredits = 0;
  _offerPriceInActivityPoints = 0;
  _offerPriceInSilver = 0;
  _offerActivityPointType = 0;
  _amountTextLeft = null;
  _amountTextRight = null;
  _totalLeft = null;
  _totalRight = null;
  _quantity = 1;
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerValueChangedEvent);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProductEvent);
      this._catalog = null;
      this.clear();
      super.dispose();
    }
  }
  init() {
    return super.init()
      ? (this.attachWidgetView(CatalogWidgetEnum.TOTAL_PRICE),
        this.window != null && (this.window.visible = false),
        this._catalog?.multiplePurchaseEnabled &&
          (this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerValueChangedEvent),
          this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProductEvent),
          this.events?.dispatchEvent?.(new FlashEvent(CatalogWidgetEventEnum.TOTAL_PRICE_WIDGET_INITIALIZED))),
        true)
      : false;
  }
  onSpinnerValueChangedEvent = __name((event) => {
    this._quantity = event.value;
    this.updateCurrencyIndicators();
  }, "onSpinnerValueChangedEvent");
  onSelectProductEvent = __name((event) => {
    if (this.window != null) {
      this.window.visible = event.offer.bundlePurchaseAllowed;
    }
    this._offerPriceInCredits = event.offer.priceInCredits;
    this._offerPriceInActivityPoints = event.offer.priceInActivityPoints;
    this._offerPriceInSilver = event.offer.priceInSilver;
    this._offerActivityPointType = event.offer.activityPointType;
    this._quantity = 1;
    this.clear();
    this.createCurrencyIndicators();
    this.updateCurrencyIndicators();
  }, "onSelectProductEvent");
  clear() {
    this._amountTextLeft = null;
    this._amountTextRight = null;
    this._totalLeft = null;
    this._totalRight = null;
    if (this._window?.findChildByName(TotalPriceWidget.ELEMENT_PLUS)) {
      this._window.findChildByName(TotalPriceWidget.ELEMENT_PLUS).visible = false;
    }
    if (this._window?.findChildByName(TotalPriceWidget.ELEMENT_AMOUNT_TEXT_LEFT)) {
      this._window.findChildByName(TotalPriceWidget.ELEMENT_AMOUNT_TEXT_LEFT).visible = false;
    }
    if (this._window?.findChildByName(TotalPriceWidget.ELEMENT_TOTAL_LEFT)) {
      this._window.findChildByName(TotalPriceWidget.ELEMENT_TOTAL_LEFT).visible = false;
    }
    if (this._window?.findChildByName(TotalPriceWidget.ELEMENT_TOTAL_RIGHT)) {
      this._window.findChildByName(TotalPriceWidget.ELEMENT_TOTAL_RIGHT).visible = false;
    }
    if (this._window?.findChildByName(TotalPriceWidget.ELEMENT_CURRENCY_INDICATOR_BITMAP_LEFT)) {
      this._window.findChildByName(TotalPriceWidget.ELEMENT_CURRENCY_INDICATOR_BITMAP_LEFT).visible = false;
    }
  }
  updateCurrencyIndicators() {
    if (this._catalog == null) return;
    let totalCredits = this._quantity * this._offerPriceInCredits;
    let totalActivityPoints = this._quantity * this._offerPriceInActivityPoints;
    let totalSilver = this._quantity * this._offerPriceInSilver;
    let discountedCredits = this._catalog.bundleDiscountEnabled
      ? this._catalog.utils.calculateBundlePrice(true, this._offerPriceInCredits, this._quantity)
      : totalCredits;
    let discountedActivityPoints = this._catalog.bundleDiscountEnabled
      ? this._catalog.utils.calculateBundlePrice(true, this._offerPriceInActivityPoints, this._quantity)
      : totalActivityPoints;
    let discountedSilver = this._catalog.bundleDiscountEnabled
      ? this._catalog.utils.calculateBundlePrice(true, this._offerPriceInSilver, this._quantity)
      : totalSilver;
    if (this._amountTextLeft != null) {
      this._amountTextLeft.caption = String(this._catalog.bundleDiscountEnabled ? discountedCredits : totalCredits);
    }
    if (this._amountTextRight != null) {
      this._amountTextRight.caption = String(
        this._offerPriceInSilver > 0
          ? this._catalog.bundleDiscountEnabled
            ? discountedSilver
            : totalSilver
          : this._catalog.bundleDiscountEnabled
            ? discountedActivityPoints
            : totalActivityPoints,
      );
    }
    if (this._totalLeft != null) {
      this._totalLeft.visible = totalCredits !== discountedCredits;
      let childByName = this._totalLeft.findChildByName("text");
      if (childByName) {
        childByName.caption = this._totalLeft.visible ? String(totalCredits) : "0";
      }
      let childByName2 = this._totalLeft.findChildByName("strike");
      if (childByName2 != null && childByName != null) {
        childByName2.width = childByName.width;
      }
    }
    if (this._totalRight != null) {
      let rightTotal = this._offerPriceInSilver > 0 ? totalSilver : totalActivityPoints;
      let rightDiscountedTotal = this._offerPriceInSilver > 0 ? discountedSilver : discountedActivityPoints;
      this._totalRight.visible = rightTotal !== rightDiscountedTotal;
      let childByName = this._totalRight.findChildByName("text");
      if (childByName) {
        childByName.caption = this._totalRight.visible ? String(rightTotal) : "0";
      }
      let childByName2 = this._totalRight.findChildByName("strike");
      if (childByName2 != null && childByName != null) {
        childByName2.width = childByName.width;
      }
    }
  }
  createCurrencyIndicators() {
    if (this._window == null || this._catalog == null) return;
    if (this._offerPriceInCredits > 0) {
      let currencyIndicator;
      if (this._offerPriceInActivityPoints > 0 || this._offerPriceInSilver > 0) {
        this._amountTextLeft = this._window.findChildByName(TotalPriceWidget.ELEMENT_AMOUNT_TEXT_LEFT);
        if (this._amountTextLeft) {
          this._amountTextLeft.visible = true;
        }
        this._totalLeft = this._window.findChildByName(TotalPriceWidget.ELEMENT_TOTAL_LEFT);
        if (this._totalLeft) {
          this._totalLeft.visible = false;
        }
        currencyIndicator = this._window.findChildByName(TotalPriceWidget.ELEMENT_CURRENCY_INDICATOR_BITMAP_LEFT);
        if (currencyIndicator) {
          currencyIndicator.visible = true;
        }
        if (this._window.findChildByName(TotalPriceWidget.ELEMENT_PLUS)) {
          this._window.findChildByName(TotalPriceWidget.ELEMENT_PLUS).visible = true;
        }
      } else {
        this._amountTextLeft = this._window.findChildByName(TotalPriceWidget.ELEMENT_AMOUNT_TEXT_RIGHT);
        this._totalLeft = this._window.findChildByName(TotalPriceWidget.ELEMENT_TOTAL_RIGHT);
        if (this._totalLeft) {
          this._totalLeft.visible = false;
        }
        currencyIndicator = this._window.findChildByName(TotalPriceWidget.ELEMENT_CURRENCY_INDICATOR_BITMAP_RIGHT);
      }
      if (currencyIndicator != null) {
        if (this.page?.acceptSeasonCurrencyAsCredits) {
          currencyIndicator.style = ActivityPointTypeEnum.getIconStyleFor(
            this._catalog.getSeasonalCurrencyActivityPointType(),
            this._catalog,
            true,
            true,
          );
          currencyIndicator.width = 53;
        } else {
          currencyIndicator.style = ActivityPointTypeEnum.getIconStyleFor(-1, this._catalog, true);
          currencyIndicator.width = 22;
        }
      }
    }
    if (this._offerPriceInActivityPoints > 0 || this._offerPriceInSilver > 0) {
      this._amountTextRight = this._window.findChildByName(TotalPriceWidget.ELEMENT_AMOUNT_TEXT_RIGHT);
      this._totalRight = this._window.findChildByName(TotalPriceWidget.ELEMENT_TOTAL_LEFT);
      if (this._totalRight) {
        this._totalRight.visible = false;
      }
      let childByName = this._window.findChildByName(TotalPriceWidget.ELEMENT_CURRENCY_INDICATOR_BITMAP_RIGHT);
      if (childByName != null) {
        childByName.style = ActivityPointTypeEnum.getIconStyleFor(
          this._offerPriceInSilver > 0 ? ActivityPointTypeEnum.SILVER : this._offerActivityPointType,
          this._catalog,
          true,
        );
      }
    }
    this._window.findChildByName(TotalPriceWidget.ELEMENT_TOTAL_PRICE_CONTAINER)?.arrangeListItems();
  }
};
