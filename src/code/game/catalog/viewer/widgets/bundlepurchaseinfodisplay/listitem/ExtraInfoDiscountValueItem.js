var ExtraInfoDiscountValueItem = class ExtraInfoDiscountValueItem extends UpdateableExtraInfoListItem {
  constructor(t, extraInfoItemData, catalog) {
    super(null, t, extraInfoItemData, ExtraInfoListItem.ALIGN_BOTTOM, true);
    this._catalog = catalog;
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
  update(extraInfoItemData) {
    super.update(extraInfoItemData);
    this._hasCreditsAndActivityPoints = extraInfoItemData.priceCredits > 0 && extraInfoItemData.priceActivityPoints > 0;
    this._activityPointsOnly = extraInfoItemData.priceActivityPoints > 0 && extraInfoItemData.priceCredits === 0;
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
    let content = this._catalog.assets.getAssetByName("thumb_up")?.content;
    let childByName = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_ICON_BITMAP);
    if (childByName != null && content != null) {
      HabboCatalogUtils.replaceCenteredImage(childByName, content.clone());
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
    let childByName = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_LEFT);
    let childByName2 = this._window.findChildByName(
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_LEFT_CURRENCY_STRIKETHROUGH,
    );
    if (childByName != null && childByName2 != null) {
      let o = childByName.x + childByName.width - childByName.textWidth;
      childByName2.x = o - ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN;
      childByName2.width =
        ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN +
        childByName.textWidth +
        ExtraInfoDiscountValueItem.STRIKETHROUGH_RIGHT_MARGIN;
    }
    let childByName3 = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_RIGHT);
    let s = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_RIGHT_CURRENCY_STRIKETHROUGH);
    if (childByName3 != null && s != null) {
      let o = childByName3.x + childByName3.width - childByName3.textWidth;
      s.x = o - ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN;
      s.width =
        ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN +
        childByName3.textWidth +
        ExtraInfoDiscountValueItem.STRIKETHROUGH_RIGHT_MARGIN;
    }
  }
  setElementText(t, r) {
    let childByName = this._window?.findChildByName(t);
    if (childByName != null) {
      childByName.caption = r;
    }
  }
  setIconStyle(t, r) {
    let childByName = this._window?.findChildByName(t);
    if (childByName != null) {
      childByName.style = ActivityPointTypeEnum.getIconStyleFor(r, this._catalog, false);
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
      let childByName = this._window?.findChildByName(a);
      if (childByName != null) {
        childByName.visible = t;
      }
    }
  }
  startSplashAnimation() {
    let childByName = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_SPLASH_STAR);
    if (childByName != null) {
      childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
      this.starAnimationTimerEvent(new TimerEvent(TimerEvent.TIMER));
      this._starAnimationTimer?.start();
    }
  }
  starAnimationTimerEvent = __name((t) => {
    let childByName = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_SPLASH_STAR);
    let content = this._catalog.assets.getAssetByName(`bundle_discount_star_${this._starAnimationFrame}`)?.content;
    if (childByName != null && content != null) {
      HabboCatalogUtils.replaceCenteredImage(childByName, content.clone());
      this._starAnimationFrame = (this._starAnimationFrame + 1) % 8;
    }
  }, "starAnimationTimerEvent");
};
