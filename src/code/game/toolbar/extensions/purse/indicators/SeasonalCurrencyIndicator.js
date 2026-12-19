var SeasonalCurrencyIndicator = class SeasonalCurrencyIndicator extends CurrencyIndicatorBase {
  static {
    __name(this, "SeasonalCurrencyIndicator");
  }
  static BG_COLOR_LIGHT = 4286084205;
  static BG_COLOR_DARK = 4283781966;
  _catalog;
  _balance = -1;
  _displayedActivityPointType;
  _toolbar;
  _r37d3cdc6ab5614 = null;
  constructor(e, t, r, a, s, o, d) {
    super(t, r);
    this._toolbar = e;
    this._catalog = a;
    this._displayedActivityPointType = o;
    this.bgColorLight = SeasonalCurrencyIndicator.BG_COLOR_LIGHT;
    this.bgColorDark = SeasonalCurrencyIndicator.BG_COLOR_DARK;
    this.textElementName = "amount";
    this.amountZeroText = s.getLocalization("purse.snowflakes.zero.amount.text", "Info");
    this.createWindow("purse_indicator_seasonal_xml", null);
    this.setAmount(0);
    e.extensionView?.attachExtension(this.extensionId, this.window, d);
    this.registerUpdateEvents(a.events);
    this.initializeCurrencyLayouts();
  }
  get displayedActivityPointType() {
    return this._displayedActivityPointType;
  }
  registerUpdateEvents(e) {
    if (!(e == null || this._r37d3cdc6ab5614 === e)) {
      this._r37d3cdc6ab5614?.removeEventListener?.(PurseEvent.ACTIVITY_POINT_BALANCE, this.onBalance);
      this._r37d3cdc6ab5614 = e;
      e.addEventListener?.(PurseEvent.ACTIVITY_POINT_BALANCE, this.onBalance);
    }
  }
  dispose() {
    this._r37d3cdc6ab5614?.removeEventListener?.(PurseEvent.ACTIVITY_POINT_BALANCE, this.onBalance);
    this._r37d3cdc6ab5614 = null;
    super.dispose();
  }
  onContainerClick(e) {
    this._catalog?.openCatalogPage(this.catalogPageName);
  }
  onBalance = __name((e) => {
    if (e.activityPointType === this.displayedActivityPointType) {
      this.setAmount(e.balance);
      if (this._balance !== -1) {
        this.animateChange(this._balance, e.balance);
      }
      this._balance = e.balance;
    }
  }, "onBalance");
  setAmount(e, t = -1) {
    let r = e.toString();
    if (e === 0) {
      r = this.amountZeroText ?? "Info";
      this.setTextUnderline(true);
    } else {
      this.setTextUnderline(false);
    }
    this.setText(r);
  }
  initializeCurrencyLayouts() {
    if (this._toolbar == null || this._catalog == null) return;
    let e = this.displayedActivityPointType;
    let t = this.window.findChildByName("seasonal_icon");
    if (t != null) {
      t.style = ActivityPointTypeEnum.getIconStyleFor(e, this._toolbar, true);
      t.fitToSize();
    }
    let r = this.window.findChildByName("seasonal_name");
    if (r != null) {
      r.text = this._catalog.getActivityPointName(e);
      r.textColor = this.currencyTextColor;
    }
    let a = this.window.findChildByName("seasonal_bg");
    if (a != null) {
      a.color = this.currencyBackgroundColor;
    }
    let s = this.window.findChildByName("change_overlay");
    if (s != null) {
      s.color = this.currencyBackgroundColor;
    }
  }
  get extensionId() {
    return `${ToolbarDisplayExtensionIds.SEASONAL_CURRENCY_EXTENSION_ID}_${this._displayedActivityPointType}`;
  }
  get seasonalCurrencyId() {
    return this._toolbar?.getProperty(`seasonalcurrency.id.${this.displayedActivityPointType}`) ?? "";
  }
  get catalogPageName() {
    return this._toolbar?.getProperty("seasonalcurrencyindicator.page") ?? "";
  }
  get currencyColor() {
    return this._toolbar?.getProperty(`seasonalcurrency.${this.seasonalCurrencyId}.color`) ?? "";
  }
  get currencyBackgroundColor() {
    return ColorConverter.hexToUint(
      this._toolbar?.getProperty(`seasonalcurrency.preset.${this.currencyColor}.border`) ?? "",
    );
  }
  get currencyTextColor() {
    return ColorConverter.hexToUint(
      this._toolbar?.getProperty(`seasonalcurrency.preset.${this.currencyColor}.font`) ?? "",
    );
  }
};
