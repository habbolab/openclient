var ExtraInfoDiscountValueItem = class ExtraInfoDiscountValueItem extends UpdateableExtraInfoListItem {
  constructor(t, r, a) {
    super(null, t, r, ExtraInfoListItem.ALIGN_BOTTOM, true);
    this._catalog = a;
    this._starAnimationTimer = new Timer(150);
    this._starAnimationTimer.addEventListener(TimerEvent.TIMER, this.starAnimationTimerEvent);
  }
  static {
    __name(this, "ExtraInfoDiscountValueItem");
  }
  static ELEMENT_SPLASH_STAR = "icon_splash_bitmap";
  static ELEMENT_ICON_BITMAP = "icon_bitmap";
  static ELEMENT_TOTAL_CURRENCY_VALUE_LEFT = "total_currency_value_left";
  static ELEMENT_TOTAL_CURRENCY_ICON_LEFT = "total_currency_icon_left";
  static ELEMENT_TOTAL_LEFT_CURRENCY_STRIKETHROUGH = "striketrough_total_currency_left";
  static ELEMENT_TOTAL_CURRENCY_VALUE_RIGHT = "total_currency_value_right";
  static ELEMENT_TOTAL_CURRENCY_ICON_RIGHT = "total_currency_icon_right";
  static ELEMENT_TOTAL_RIGHT_CURRENCY_STRIKETHROUGH = "striketrough_total_currency_right";
  static ELEMENT_DISCOUNT_CURRENCY_VALUE_LEFT = "discount_currency_value_left";
  static ELEMENT_DISCOUNT_CURRENCY_ICON_LEFT = "discount_currency_icon_left";
  static ELEMENT_DISCOUNT_CURRENCY_VALUE_RIGHT = "discount_currency_value_right";
  static ELEMENT_DISCOUNT_CURRENCY_ICON_RIGHT = "discount_currency_icon_right";
  static STRIKETHROUGH_LEFT_MARGIN = 4;
  static STRIKETHROUGH_RIGHT_MARGIN = 20;
  _window = null;
  _dirty = true;
  _starAnimationFrame = 0;
  _starAnimationTimer = null;
  _hasCreditsAndActivityPoints = false;
  _creditsOnly = false;
  _activityPointsOnly = false;
  _currencyIconsSet = false;
  dispose() {
    if (!this.disposed) {
      this._starAnimationTimer?.stop();
      this._starAnimationTimer?.removeEventListener(TimerEvent.TIMER, this.starAnimationTimerEvent);
      this._starAnimationTimer = null;
      this._window?.dispose();
      this._window = null;
    }
    super.dispose();
  }
  update(t) {
    super.update(t);
    this._hasCreditsAndActivityPoints = t.priceCredits > 0 && t.priceActivityPoints > 0;
    this._activityPointsOnly = t.priceActivityPoints > 0 && t.priceCredits === 0;
    this._creditsOnly = !this._hasCreditsAndActivityPoints && !this._activityPointsOnly;
    this._dirty = true;
    this.render();
    if (!this._currencyIconsSet) {
      this.setCurrencyIcons();
    }
  }
  getRenderedWindow() {
    if (this._dirty) {
      this.render();
    }
    return this._window;
  }
  createWindow() {
    this._window = this._catalog.utils.createWindow("discountValueItem");
    let t = this._catalog.assets.getAssetByName("thumb_up")?.content;
    let r = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_ICON_BITMAP);
    if (r != null && t != null) {
      HabboCatalogUtils.replaceCenteredImage(r, t.clone());
    }
    this.startSplashAnimation();
  }
  render() {
    if (this._window == null) {
      this.createWindow();
    }
    if (this._window != null) {
      this.updateColumns();
      this.updatePriceIndicators();
      this.updateStrikeThroughElements();
      this._dirty = false;
    }
  }
  updateColumns() {
    this.setLeftColumnVisibility(!(this._activityPointsOnly || this._creditsOnly));
  }
  setCurrencyIcons() {
    if (this._window != null) {
      if (this._hasCreditsAndActivityPoints) {
        this.setIconStyle(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_ICON_LEFT, -1);
        this.setIconStyle(ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_ICON_LEFT, -1);
      }
      if (this._creditsOnly) {
        this.setIconStyle(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_ICON_RIGHT, -1);
        this.setIconStyle(ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_ICON_RIGHT, -1);
      } else {
        this.setIconStyle(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_ICON_RIGHT, this.data.activityPointType);
        this.setIconStyle(ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_ICON_RIGHT, this.data.activityPointType);
      }
      this._currencyIconsSet = true;
    }
  }
  updatePriceIndicators() {
    if (this._hasCreditsAndActivityPoints) {
      this.setElementText(
        ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_LEFT,
        String(this.data.quantity * this.data.priceCredits),
      );
      this.setElementText(
        ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_VALUE_LEFT,
        String(this.data.quantity * this.data.priceCredits - this.data.discountPriceCredits),
      );
    }
    if (this._creditsOnly) {
      this.setElementText(
        ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_RIGHT,
        String(this.data.quantity * this.data.priceCredits),
      );
      this.setElementText(
        ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_VALUE_RIGHT,
        String(this.data.quantity * this.data.priceCredits - this.data.discountPriceCredits),
      );
    } else {
      this.setElementText(
        ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_RIGHT,
        String(this.data.quantity * this.data.priceActivityPoints),
      );
      this.setElementText(
        ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_VALUE_RIGHT,
        String(this.data.quantity * this.data.priceActivityPoints - this.data.discountPriceActivityPoints),
      );
    }
  }
  updateStrikeThroughElements() {
    if (this._window == null) return;
    let t = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_LEFT);
    let r = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_LEFT_CURRENCY_STRIKETHROUGH);
    if (t != null && r != null) {
      let o = t.x + t.width - t.textWidth;
      r.x = o - ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN;
      r.width =
        ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN +
        t.textWidth +
        ExtraInfoDiscountValueItem.STRIKETHROUGH_RIGHT_MARGIN;
    }
    let a = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_RIGHT);
    let s = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_RIGHT_CURRENCY_STRIKETHROUGH);
    if (a != null && s != null) {
      let o = a.x + a.width - a.textWidth;
      s.x = o - ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN;
      s.width =
        ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN +
        a.textWidth +
        ExtraInfoDiscountValueItem.STRIKETHROUGH_RIGHT_MARGIN;
    }
  }
  setElementText(t, r) {
    let a = this._window?.findChildByName(t);
    if (a != null) {
      a.caption = r;
    }
  }
  setIconStyle(t, r) {
    let a = this._window?.findChildByName(t);
    if (a != null) {
      a.style = ActivityPointTypeEnum.getIconStyleFor(r, this._catalog, false);
    }
  }
  setLeftColumnVisibility(t) {
    let r = [
      ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_ICON_LEFT,
      ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_VALUE_LEFT,
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_ICON_LEFT,
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_LEFT_CURRENCY_STRIKETHROUGH,
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_LEFT,
    ];
    for (let a of r) {
      let s = this._window?.findChildByName(a);
      if (s != null) {
        s.visible = t;
      }
    }
  }
  startSplashAnimation() {
    let t = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_SPLASH_STAR);
    if (t != null) {
      t.bitmap = new BitmapData(t.width, t.height, true, 0);
      this.starAnimationTimerEvent(new TimerEvent(TimerEvent.TIMER));
      this._starAnimationTimer?.start();
    }
  }
  starAnimationTimerEvent = __name((t) => {
    let r = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_SPLASH_STAR);
    let s = this._catalog.assets.getAssetByName(`bundle_discount_star_${this._starAnimationFrame}`)?.content;
    if (r != null && s != null) {
      HabboCatalogUtils.replaceCenteredImage(r, s.clone());
      this._starAnimationFrame = (this._starAnimationFrame + 1) % 8;
    }
  }, "starAnimationTimerEvent");
};
