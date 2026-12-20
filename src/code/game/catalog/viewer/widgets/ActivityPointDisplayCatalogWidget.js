var ActivityPointDisplayCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "ActivityPointDisplayCatalogWidget");
  }
  constructor(window) {
    super(window);
  }
  dispose() {
    this.page?.viewer.catalog?.events.removeEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this.onPurseUpdate);
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.ACTIVITY_POINT_DISPLAY);
    let activityPointsText = this._window?.findChildByName("activity_points_txt");
    if (activityPointsText != null) {
      activityPointsText.caption = "";
    }
    this.page?.viewer.catalog?.events.addEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this.onPurseUpdate);
    return this.updateAmount();
  }
  updateAmount() {
    if (this.disposed || this._window == null) return false;
    let activityPointType = this.getActivityPointType();
    if (activityPointType < 1 || !ActivityPointTypeEnum.isVisible(activityPointType)) {
      this._window.visible = false;
      return false;
    }
    let catalog = this.page?.viewer.catalog;
    if (catalog?.localization == null) return false;
    let localizationKey = "catalog.purchase.youractivitypoints";
    catalog.localization.registerParameter(
      localizationKey,
      "activitypoints",
      `${catalog.getPurse().getActivityPointsForType(activityPointType)}`,
    );
    catalog.localization.registerParameter(
      localizationKey,
      "currencyname",
      catalog.getActivityPointName(activityPointType),
    );
    let activityPointsText = this._window.findChildByName("activity_points_txt");
    if (activityPointsText != null) {
      activityPointsText.caption = catalog.localization.getLocalization(localizationKey);
    }
    let activityPointIcon = this._window.findChildByName("activity_point_icon");
    if (activityPointIcon != null) {
      activityPointIcon.style = ActivityPointTypeEnum.getIconStyleFor(activityPointType, catalog, true);
    }
    this._window.visible = true;
    return true;
  }
  onPurseUpdate = __name((event) => {
    this.updateAmount();
  }, "onPurseUpdate");
  getActivityPointType() {
    if (this.page?.offers == null) return 0;
    for (let offer of this.page.offers) if (offer.activityPointType > 0) return offer.activityPointType;
    return 0;
  }
};
