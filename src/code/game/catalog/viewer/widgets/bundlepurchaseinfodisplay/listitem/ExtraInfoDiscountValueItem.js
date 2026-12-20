var ExtraInfoDiscountValueItem = class ExtraInfoDiscountValueItem extends UpdateableExtraInfoListItem {
  constructor(itemId, extraInfoItemData, catalog) {
    super(null, itemId, extraInfoItemData, ExtraInfoListItem.ALIGN_BOTTOM, true);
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
    let iconBitmap = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_ICON_BITMAP);
    if (iconBitmap != null && content != null) {
      HabboCatalogUtils.replaceCenteredImage(iconBitmap, content.clone());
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
    let totalValueLeft = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_LEFT);
    let strikethroughLeft = this._window.findChildByName(
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_LEFT_CURRENCY_STRIKETHROUGH,
    );
    if (totalValueLeft != null && strikethroughLeft != null) {
      let textStartX = totalValueLeft.x + totalValueLeft.width - totalValueLeft.textWidth;
      strikethroughLeft.x = textStartX - ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN;
      strikethroughLeft.width =
        ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN +
        totalValueLeft.textWidth +
        ExtraInfoDiscountValueItem.STRIKETHROUGH_RIGHT_MARGIN;
    }
    let totalValueRight = this._window.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_RIGHT);
    let strikethroughRight = this._window.findChildByName(
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_RIGHT_CURRENCY_STRIKETHROUGH,
    );
    if (totalValueRight != null && strikethroughRight != null) {
      let textStartX = totalValueRight.x + totalValueRight.width - totalValueRight.textWidth;
      strikethroughRight.x = textStartX - ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN;
      strikethroughRight.width =
        ExtraInfoDiscountValueItem.STRIKETHROUGH_LEFT_MARGIN +
        totalValueRight.textWidth +
        ExtraInfoDiscountValueItem.STRIKETHROUGH_RIGHT_MARGIN;
    }
  }
  setElementText(elementName, text) {
    let element = this._window?.findChildByName(elementName);
    if (element != null) {
      element.caption = text;
    }
  }
  setIconStyle(elementName, activityPointType) {
    let icon = this._window?.findChildByName(elementName);
    if (icon != null) {
      icon.style = ActivityPointTypeEnum.getIconStyleFor(activityPointType, this._catalog, false);
    }
  }
  setLeftColumnVisibility(visible) {
    let elementNames = [
      ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_ICON_LEFT,
      ExtraInfoDiscountValueItem.ELEMENT_DISCOUNT_CURRENCY_VALUE_LEFT,
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_ICON_LEFT,
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_LEFT_CURRENCY_STRIKETHROUGH,
      ExtraInfoDiscountValueItem.ELEMENT_TOTAL_CURRENCY_VALUE_LEFT,
    ];
    for (let elementName of elementNames) {
      let element = this._window?.findChildByName(elementName);
      if (element != null) {
        element.visible = visible;
      }
    }
  }
  startSplashAnimation() {
    let splashStar = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_SPLASH_STAR);
    if (splashStar != null) {
      splashStar.bitmap = new BitmapData(splashStar.width, splashStar.height, true, 0);
      this.starAnimationTimerEvent(new TimerEvent(TimerEvent.TIMER));
      this._starAnimationTimer?.start();
    }
  }
  starAnimationTimerEvent = __name((event) => {
    let splashStar = this._window?.findChildByName(ExtraInfoDiscountValueItem.ELEMENT_SPLASH_STAR);
    let content = this._catalog.assets.getAssetByName(`bundle_discount_star_${this._starAnimationFrame}`)?.content;
    if (splashStar != null && content != null) {
      HabboCatalogUtils.replaceCenteredImage(splashStar, content.clone());
      this._starAnimationFrame = (this._starAnimationFrame + 1) % 8;
    }
  }, "starAnimationTimerEvent");
};
