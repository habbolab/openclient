var BundlePurchaseExtraInfoWidget = class BundlePurchaseExtraInfoWidget extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
  }
  static {
    __name(this, "BundlePurchaseExtraInfoWidget");
  }
  static PROMO_ITEM_DROP_DELAY_MS = 4e3;
  _extraInfoViewManager = null;
  _lastSpinnerValue = 1;
  _offerPriceInCredits = 0;
  _offerPriceInActivityPoints = 0;
  _offerActivityPointType = 0;
  _itemBadgeCode = "";
  _promoItemId = -1;
  _discountItemId = -1;
  _bundleInfoItemId = -1;
  _promoItemRemoved = false;
  _promoItemDropDownTimer = null;
  init() {
    return this._catalog.multiplePurchaseEnabled
      ? super.init()
        ? ((this._extraInfoViewManager = new ExtraInfoViewManager(this, this._catalog)),
          this.events?.addEventListener?.(CatalogWidgetBundleDisplayExtraInfoEvent.RESET, this.onResetEvent),
          this.events?.addEventListener?.(CatalogWidgetBundleDisplayExtraInfoEvent.HIDE, this.onHideEvent),
          this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerEvent),
          this.events?.addEventListener?.(
            CatalogWidgetBundleDisplayExtraInfoEvent.ITEM_CLICKED,
            this.onExtraInfoItemClickedEvent,
          ),
          (this._promoItemDropDownTimer = new Timer(BundlePurchaseExtraInfoWidget.PROMO_ITEM_DROP_DELAY_MS, 1)),
          this._promoItemDropDownTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onPromoItemDropDownTimerEvent),
          true)
        : false
      : true;
  }
  dispose() {
    if (!this.disposed) {
      this._extraInfoViewManager?.dispose();
      this._extraInfoViewManager = null;
      this._promoItemDropDownTimer?.stop();
      this._promoItemDropDownTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onPromoItemDropDownTimerEvent);
      this._promoItemDropDownTimer = null;
      this.events?.removeEventListener?.(CatalogWidgetBundleDisplayExtraInfoEvent.RESET, this.onResetEvent);
      this.events?.removeEventListener?.(CatalogWidgetBundleDisplayExtraInfoEvent.HIDE, this.onHideEvent);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerEvent);
      this.events?.removeEventListener?.(
        CatalogWidgetBundleDisplayExtraInfoEvent.ITEM_CLICKED,
        this.onExtraInfoItemClickedEvent,
      );
    }
    super.dispose();
  }
  createPromoItem() {
    let extraInfoItemData = new ExtraInfoItemData(ExtraInfoItemData.TYPE_PROMO);
    extraInfoItemData.quantity = this._lastSpinnerValue;
    this._promoItemId = this._extraInfoViewManager?.addItem(extraInfoItemData) ?? -1;
  }
  updatePromoItem(t) {
    if (this._promoItemId === -1) return;
    let item = this._extraInfoViewManager?.getItem(this._promoItemId);
    let data = item?.data;
    if (!(item == null || data == null)) {
      data.quantity = t;
      item.update(data);
    }
  }
  removePromoItem() {
    if (this._promoItemId !== -1) {
      this._extraInfoViewManager?.removeItem(this._promoItemId);
      this._promoItemId = -1;
    }
  }
  createDiscountValueItem() {
    let extraInfoItemData = new ExtraInfoItemData(ExtraInfoItemData.TYPE_DISCOUNT_VALUE);
    extraInfoItemData.quantity = this._lastSpinnerValue;
    extraInfoItemData.priceActivityPoints = this._offerPriceInActivityPoints;
    extraInfoItemData.activityPointType = this._offerActivityPointType;
    extraInfoItemData.priceCredits = this._offerPriceInCredits;
    this._discountItemId = this._extraInfoViewManager?.addItem(extraInfoItemData) ?? -1;
    this._catalog.utils.discountShownEventTrack();
  }
  updateDiscountValueItem(t) {
    if (this._discountItemId === -1) return;
    let item = this._extraInfoViewManager?.getItem(this._discountItemId);
    let data = item?.data;
    if (!(item == null || data == null)) {
      data.quantity = t;
      data.discountPriceCredits = this._catalog.utils.calculateBundlePrice(true, this._offerPriceInCredits, t);
      data.discountPriceActivityPoints = this._catalog.utils.calculateBundlePrice(
        true,
        this._offerPriceInActivityPoints,
        t,
      );
      item.update(data);
    }
  }
  removeDiscountValueItem() {
    if (this._discountItemId !== -1) {
      this._extraInfoViewManager?.removeItem(this._discountItemId);
      this._discountItemId = -1;
    }
  }
  createBundleInfoItem() {
    let extraInfoItemData = new ExtraInfoItemData(ExtraInfoItemData.TYPE_BUNDLES_INFO_SCREEN);
    this._bundleInfoItemId = this._extraInfoViewManager?.addItem(extraInfoItemData) ?? -1;
    this._catalog.utils.bundlesInfoShownEventTrack();
  }
  removeBundleInfoItem() {
    if (this._bundleInfoItemId !== -1) {
      this._extraInfoViewManager?.removeItem(this._bundleInfoItemId);
      this._bundleInfoItemId = -1;
    }
  }
  onResetEvent = __name((t) => {
    if (!(this.disposed || t.data == null)) {
      if (this.window != null) {
        this.window.visible = true;
      }
      this._offerPriceInCredits = t.data.priceCredits;
      this._offerPriceInActivityPoints = t.data.priceActivityPoints;
      this._offerActivityPointType = t.data.activityPointType;
      this._itemBadgeCode = t.data.badgeCode;
      this._extraInfoViewManager?.clear();
      this._discountItemId = -1;
      this._promoItemId = -1;
      this._promoItemDropDownTimer?.start();
    }
  }, "onResetEvent");
  onSpinnerEvent = __name((t) => {
    if (!(
      this.disposed ||
      !this._catalog.bundleDiscountEnabled ||
      t.type !== CatalogWidgetSpinnerEvent.VALUE_CHANGED
    )) {
      if (t.value !== this._lastSpinnerValue) {
        if (
          t.value >= (this._catalog.bundleDiscountRuleset?.bundleSize ?? Number.MAX_SAFE_INTEGER) &&
          this._discountItemId === -1
        ) {
          this.createDiscountValueItem();
        } else {
          if (t.value < (this._catalog.bundleDiscountRuleset?.bundleSize ?? Number.MAX_SAFE_INTEGER)) {
            this.removeDiscountValueItem();
          }
        }
        this.updatePromoItem(t.value);
        this.updateDiscountValueItem(t.value);
        this._lastSpinnerValue = t.value;
        this.removeBundleInfoItem();
        if (this._lastSpinnerValue >= this._catalog.utils.bundleDiscountHighestFlatPriceStep) {
          this.removePromoItem();
          this._promoItemRemoved = true;
        } else {
          if (this._promoItemRemoved) {
            this.createPromoItem();
            this._promoItemRemoved = false;
          }
        }
        this._catalog.utils.spinnerValueChangedEventTrack();
      }
    }
  }, "onSpinnerEvent");
  onHideEvent = __name((t) => {
    if (this.window != null) {
      this.window.visible = false;
    }
  }, "onHideEvent");
  onExtraInfoItemClickedEvent = __name((t) => {
    switch (t.id) {
      case this._promoItemId:
        if (this._bundleInfoItemId === -1) {
          this.createBundleInfoItem();
        }
        break;
      case this._bundleInfoItemId:
        this.removeBundleInfoItem();
        break;
    }
  }, "onExtraInfoItemClickedEvent");
  onPromoItemDropDownTimerEvent = __name((t) => {
    this.createPromoItem();
  }, "onPromoItemDropDownTimerEvent");
};
