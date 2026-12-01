var ExtraInfoPromoItem = class ExtraInfoPromoItem extends UpdateableExtraInfoListItem {
  constructor(t, r, a, s) {
    super(t, r, a, ExtraInfoListItem.ALIGN_TOP);
    this._catalog = s;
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
  update(t) {
    super.update(t);
    let r = this._nextDiscountLevel;
    this.resolveNextDiscountLevel();
    if (this._nextDiscountLevel !== r) {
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
    let t = this._window?.findChildByName("icon_bitmap");
    let r = this._catalog.assets.getAssetByName("thumb_up")?.content;
    if (t != null && r != null) {
      HabboCatalogUtils.replaceCenteredImage(t, r.clone());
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
    let t = this._catalog.localization?.getLocalization(ExtraInfoPromoItem.PROMO_LOCALIZATION_KEY, "") ?? "";
    let r = this._window.findChildByName("promo_text");
    let a = this._window.findChildByName("promo_text_effect");
    if (r != null) {
      r.caption = t;
    }
    if (a != null) {
      a.caption = t;
    }
    this._dirty = false;
  }
  resolveNextDiscountLevel() {
    this._nextDiscountLevel = 0;
    let t = Array.from(this._nextDiscountMap.keys()).sort((r, a) => r - a);
    for (let r of t)
      if (r > this.data.quantity) {
        this._nextDiscountLevel = r;
        break;
      }
  }
  createNextDiscountMap() {
    let t = 0;
    for (let r = 1; r <= 100; r++) {
      let a = this._catalog.utils.calculateBundlePrice(true, 1, r);
      let s = r - a;
      if (s > t && this._catalog.utils.bundleDiscountFlatPriceSteps.indexOf(r) === -1) {
        this._nextDiscountMap.set(r, s);
        t = s;
      }
    }
  }
  onEffectTimer = __name((t) => {
    if (this._effectBlend <= 0 || this._window == null) return;
    this._effectBlend = Math.max(0, this._effectBlend - 0.1);
    let r = this._window.findChildByName("promo_text_effect");
    if (r != null) {
      r.blend = this._effectBlend;
    }
  }, "onEffectTimer");
  windowProcedure = __name((t, r) => {
    if (!(r.name !== "click_region" || this._widget == null))
      switch (t.type) {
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
          let a = this._window?.findChildByName("promo_text");
          if (a != null) {
            a.textColor = 12582911;
          }
          break;
        }
        case WindowMouseEvent.OUT: {
          let a = this._window?.findChildByName("promo_text");
          if (a != null) {
            a.textColor = 16777215;
          }
          break;
        }
      }
  }, "windowProcedure");
};
