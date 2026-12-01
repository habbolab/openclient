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
    let e = this._window?.findChildByName("activity_points_txt");
    if (e != null) {
      e.caption = "";
    }
    this.page?.viewer.catalog?.events.addEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this.onPurseUpdate);
    return this.updateAmount();
  }
  updateAmount() {
    if (this.disposed || this._window == null) return false;
    let e = this.getActivityPointType();
    if (e < 1 || !ActivityPointTypeEnum.isVisible(e)) {
      this._window.visible = false;
      return false;
    }
    let t = this.page?.viewer.catalog;
    if (t?.localization == null) return false;
    let r = "catalog.purchase.youractivitypoints";
    t.localization.registerParameter(r, "activitypoints", `${t.getPurse().getActivityPointsForType(e)}`);
    t.localization.registerParameter(r, "currencyname", t.getActivityPointName(e));
    let a = this._window.findChildByName("activity_points_txt");
    if (a != null) {
      a.caption = t.localization.getLocalization(r);
    }
    let s = this._window.findChildByName("activity_point_icon");
    if (s != null) {
      s.style = ActivityPointTypeEnum.getIconStyleFor(e, t, true);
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
