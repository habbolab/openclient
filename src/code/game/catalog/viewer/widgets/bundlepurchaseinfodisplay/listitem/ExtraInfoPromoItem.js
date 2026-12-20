var ExtraInfoPromoItem = class ExtraInfoPromoItem extends UpdateableExtraInfoListItem {
  constructor(bundlePurchaseExtraInfoWidget, itemId, extraInfoItemData, catalog) {
    super(bundlePurchaseExtraInfoWidget, itemId, extraInfoItemData, ExtraInfoListItem.ALIGN_TOP);
    this._catalog = catalog;
    this.createNextDiscountMap();
    this.resolveNextDiscountLevel();
    this._effectTimer = new Timer(50);
    this._effectTimer.addEventListener(TimerEvent.TIMER, this.onEffectTimer);
    this._effectTimer.start();
  }
  static {
    __name(this, "ExtraInfoPromoItem");
  }
  static PROMO_LOCALIZATION_KEY = "catalog.bundlewidget.discount.promo";
  _window = null;
  _dirty = true;
  _nextDiscountMap = new Map();
  _nextDiscountLevel = 0;
  _effectBlend = 0;
  _effectTimer = null;
  dispose() {
    if (!this.disposed) {
      this._effectTimer?.stop();
      this._effectTimer?.removeEventListener(TimerEvent.TIMER, this.onEffectTimer);
      this._effectTimer = null;
      this._window?.dispose();
      this._window = null;
      this._nextDiscountMap.clear();
    }
    super.dispose();
  }
  update(extraInfoItemData) {
    super.update(extraInfoItemData);
    let nextDiscountLevel = this._nextDiscountLevel;
    this.resolveNextDiscountLevel();
    if (this._nextDiscountLevel !== nextDiscountLevel) {
      this._effectBlend = 1;
    }
    this._dirty = true;
    this.render();
  }
  getRenderedWindow() {
    if (this._window == null) {
      this.createWindow();
    }
    if (this._dirty) {
      this.render();
    }
    return this._window;
  }
  createWindow() {
    this._window = this._catalog.utils.createWindow("discountPromoItem");
    this._window.procedure = this.windowProcedure;
    let childByName = this._window?.findChildByName("icon_bitmap");
    let content = this._catalog.assets.getAssetByName("thumb_up")?.content;
    if (childByName != null && content != null) {
      HabboCatalogUtils.replaceCenteredImage(childByName, content.clone());
    }
  }
  render() {
    if (this._window == null) return;
    this._catalog.localization?.registerParameter(
      ExtraInfoPromoItem.PROMO_LOCALIZATION_KEY,
      "quantity",
      String(this._nextDiscountLevel),
    );
    this._catalog.localization?.registerParameter(
      ExtraInfoPromoItem.PROMO_LOCALIZATION_KEY,
      "discount",
      String(this._nextDiscountMap.get(this._nextDiscountLevel) ?? 0),
    );
    let localization = this._catalog.localization?.getLocalization(ExtraInfoPromoItem.PROMO_LOCALIZATION_KEY, "") ?? "";
    let childByName = this._window.findChildByName("promo_text");
    let childByName2 = this._window.findChildByName("promo_text_effect");
    if (childByName != null) {
      childByName.caption = localization;
    }
    if (childByName2 != null) {
      childByName2.caption = localization;
    }
    this._dirty = false;
  }
  resolveNextDiscountLevel() {
    this._nextDiscountLevel = 0;
    let levels = Array.from(this._nextDiscountMap.keys()).sort((left, right) => left - right);
    for (let level of levels)
      if (level > this.data.quantity) {
        this._nextDiscountLevel = level;
        break;
      }
  }
  createNextDiscountMap() {
    let bestDiscount = 0;
    for (let i = 1; i <= 100; i++) {
      let bundlePrice = this._catalog.utils.calculateBundlePrice(true, 1, i);
      let discount = i - bundlePrice;
      if (discount > bestDiscount && this._catalog.utils.bundleDiscountFlatPriceSteps.indexOf(i) === -1) {
        this._nextDiscountMap.set(i, discount);
        bestDiscount = discount;
      }
    }
  }
  onEffectTimer = __name((event) => {
    if (this._effectBlend <= 0 || this._window == null) return;
    this._effectBlend = Math.max(0, this._effectBlend - 0.1);
    let childByName = this._window.findChildByName("promo_text_effect");
    if (childByName != null) {
      childByName.blend = this._effectBlend;
    }
  }, "onEffectTimer");
  windowProcedure = __name((event, target) => {
    if (!(target.name !== "click_region" || this._widget == null))
      switch (event.type) {
        case WindowMouseEvent.CLICK:
          this._widget.events?.dispatchEvent?.(
            new CatalogWidgetBundleDisplayExtraInfoEvent(
              CatalogWidgetBundleDisplayExtraInfoEvent.ITEM_CLICKED,
              this.data,
              this.id,
            ),
          );
          break;
        case WindowMouseEvent.OVER: {
          let childByName = this._window?.findChildByName("promo_text");
          if (childByName != null) {
            childByName.textColor = 12582911;
          }
          break;
        }
        case WindowMouseEvent.OUT: {
          let childByName = this._window?.findChildByName("promo_text");
          if (childByName != null) {
            childByName.textColor = 16777215;
          }
          break;
        }
      }
  }, "windowProcedure");
};
