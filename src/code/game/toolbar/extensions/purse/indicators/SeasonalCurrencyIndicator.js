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
  _catalogEvents = null;
  constructor(
    toolbar,
    windowManagerComponent,
    assetLibraryCollection,
    catalog,
    coreLocalizationManager,
    displayedActivityPointType,
    slot,
  ) {
    super(windowManagerComponent, assetLibraryCollection);
    this._toolbar = toolbar;
    this._catalog = catalog;
    this._displayedActivityPointType = displayedActivityPointType;
    this.bgColorLight = SeasonalCurrencyIndicator.BG_COLOR_LIGHT;
    this.bgColorDark = SeasonalCurrencyIndicator.BG_COLOR_DARK;
    this.textElementName = "amount";
    this.amountZeroText = coreLocalizationManager.getLocalization("purse.snowflakes.zero.amount.text", "Info");
    this.createWindow("purse_indicator_seasonal_xml", null);
    this.setAmount(0);
    toolbar.extensionView?.attachExtension(this.extensionId, this.window, slot);
    this.registerUpdateEvents(catalog.events);
    this.initializeCurrencyLayouts();
  }
  get displayedActivityPointType() {
    return this._displayedActivityPointType;
  }
  registerUpdateEvents(catalogEvents) {
    if (!(catalogEvents == null || this._catalogEvents === catalogEvents)) {
      this._catalogEvents?.removeEventListener?.(PurseEvent.ACTIVITY_POINT_BALANCE, this.onBalance);
      this._catalogEvents = catalogEvents;
      catalogEvents.addEventListener?.(PurseEvent.ACTIVITY_POINT_BALANCE, this.onBalance);
    }
  }
  dispose() {
    this._catalogEvents?.removeEventListener?.(PurseEvent.ACTIVITY_POINT_BALANCE, this.onBalance);
    this._catalogEvents = null;
    super.dispose();
  }
  onContainerClick(windowMouseEvent) {
    this._catalog?.openCatalogPage(this.catalogPageName);
  }
  onBalance = __name((purseEvent) => {
    if (purseEvent.activityPointType === this.displayedActivityPointType) {
      this.setAmount(purseEvent.balance);
      if (this._balance !== -1) {
        this.animateChange(this._balance, purseEvent.balance);
      }
      this._balance = purseEvent.balance;
    }
  }, "onBalance");
  setAmount(amount, unused = -1) {
    let text = amount.toString();
    if (amount === 0) {
      text = this.amountZeroText ?? "Info";
      this.setTextUnderline(true);
    } else {
      this.setTextUnderline(false);
    }
    this.setText(text);
  }
  initializeCurrencyLayouts() {
    if (this._toolbar == null || this._catalog == null) return;
    let displayedActivityPointType = this.displayedActivityPointType;
    let seasonalIcon = this.window.findChildByName("seasonal_icon");
    if (seasonalIcon != null) {
      seasonalIcon.style = ActivityPointTypeEnum.getIconStyleFor(displayedActivityPointType, this._toolbar, true);
      seasonalIcon.fitToSize();
    }
    let seasonalName = this.window.findChildByName("seasonal_name");
    if (seasonalName != null) {
      seasonalName.text = this._catalog.getActivityPointName(displayedActivityPointType);
      seasonalName.textColor = this.currencyTextColor;
    }
    let seasonalBackground = this.window.findChildByName("seasonal_bg");
    if (seasonalBackground != null) {
      seasonalBackground.color = this.currencyBackgroundColor;
    }
    let changeOverlay = this.window.findChildByName("change_overlay");
    if (changeOverlay != null) {
      changeOverlay.color = this.currencyBackgroundColor;
    }
  }
  get extensionId() {
    return `${ToolbarDisplayExtensionIds.SEASONAL_CURRENCY_EXTENSION_ID}_${this._displayedActivityPointType}`;
  }
  get seasonalCurrencyId() {
    return this._toolbar?.getProperty(`seasonalcurrency.id.${this.displayedActivityPointType}`) ?? "";
  }
  get catalogPageName() {
    let seasonalCurrencyId = this.seasonalCurrencyId;
    if (seasonalCurrencyId) {
      let pageName = this._toolbar?.getProperty(`seasonalcurrency.${seasonalCurrencyId}.page`).trim();
      if (pageName) return pageName;
    }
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
