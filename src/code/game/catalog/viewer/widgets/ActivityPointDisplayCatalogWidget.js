var ActivityPointDisplayCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "ActivityPointDisplayCatalogWidget");
  }
  constructor(e) {
    super(e);
  }
  dispose() {
    this.page?.viewer.catalog?.events.removeEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this.onPurseUpdate);
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.ACTIVITY_POINT_DISPLAY);
    let childByName = this._window?.findChildByName("activity_points_txt");
    if (childByName != null) {
      childByName.caption = "";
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
    let r = "catalog.purchase.youractivitypoints";
    catalog.localization.registerParameter(
      r,
      "activitypoints",
      `${catalog.getPurse().getActivityPointsForType(activityPointType)}`,
    );
    catalog.localization.registerParameter(r, "currencyname", catalog.getActivityPointName(activityPointType));
    let childByName = this._window.findChildByName("activity_points_txt");
    if (childByName != null) {
      childByName.caption = catalog.localization.getLocalization(r);
    }
    let childByName2 = this._window.findChildByName("activity_point_icon");
    if (childByName2 != null) {
      childByName2.style = ActivityPointTypeEnum.getIconStyleFor(activityPointType, catalog, true);
    }
    this._window.visible = true;
    return true;
  }
  onPurseUpdate = __name((e) => {
    this.updateAmount();
  }, "onPurseUpdate");
  getActivityPointType() {
    if (this.page?.offers == null) return 0;
    for (let e of this.page.offers) if (e.activityPointType > 0) return e.activityPointType;
    return 0;
  }
};
