var PurseAreaExtension = class PurseAreaExtension {
  static {
    __name(this, "PurseAreaExtension");
  }
  static MENU_HELP = "HELP";
  _toolbar;
  _window;
  _clubArea;
  _rc374f89d01cfaf;
  _catalog;
  constructor(e, t) {
    this._toolbar = e;
    this._catalog = t;
    this._window = e.windowManager.buildFromXML(e.assets.getAssetByName("purse_xml")?.content);
    if (this._window == null) throw new Error("Failed to construct purse area from XML.");
    this._window.procedure = this.windowProcedure;
    this._clubArea = this._window.findChildByName("settings_button").clone();
    this._clubArea.name = "cinematic_settings_button";
    this._clubArea.x = this._window.width - this._clubArea.width;
    this._clubArea.y = 0;
    this._clubArea.procedure = this._window.procedure;
    this._window.addChild(this._clubArea);
    this._r640fa8c1e63732(e.roomEngine?._rcd3705bdcee63e ?? false);
    this._rc374f89d01cfaf = new PurseClubArea(e, this._window);
    this._catalog.events?.addEventListener?.(PurseEvent.CREDIT_BALANCE, this.onCreditsBalance);
    this._catalog.events?.addEventListener?.(PurseEvent.ACTIVITY_POINT_BALANCE, this.onPointBalance);
    this.updateCreditAndPointValues();
    e.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.PURSE,
      this._window,
      ExtensionFixedSlotsEnum.SLOT_PURSE,
    );
    let r = this._window.findChildByName("credit_count");
    if (r != null) {
      e.windowManager.registerHintWindow("credit_count", r);
    }
    this.refreshIndicators();
  }
  _r640fa8c1e63732(e) {
    let t = this._window?.findChildByName("purse_contents");
    if (!(this._window == null || t == null)) {
      t.visible = !e;
      this._clubArea.visible = e;
      this._window.height = e ? this._clubArea.height : t.height;
    }
  }
  get disposed() {
    return this._toolbar == null;
  }
  get clubArea() {
    if (this._rc374f89d01cfaf == null) throw new Error("Purse club area is not available.");
    return this._rc374f89d01cfaf;
  }
  dispose() {
    if (!this.disposed) {
      this._clubArea.dispose();
      this._rc374f89d01cfaf?.dispose();
      this._rc374f89d01cfaf = null;
      this._catalog = null;
      this._toolbar = null;
    }
  }
  getIconLocation(e) {
    let t = this._window?.findChildByName(e);
    if (t != null && this._window != null) {
      let r = t.rectangle;
      r.x += this._window.desktop.width - this._window.width;
      r.y += this._window.y;
      return r;
    }
    return null;
  }
  getIcon(e) {
    return this._window?.findChildByName(e) ?? null;
  }
  refreshIndicators() {
    let e = this._catalog?.earnings.showingIndicator ?? false;
    if (this.earningsUnseenIndicator != null) {
      this.earningsUnseenIndicator.visible = e;
    }
  }
  updateCreditAndPointValues() {
    if (this._catalog == null || this._window == null || this._toolbar == null) return;
    let e = this._catalog.getPurse();
    let t = this._window.findChildByName("credit_count");
    if (t != null) {
      t.caption = e.credits.toString();
    }
    let r = this._window.findChildByName("ducket_count");
    if (r != null) {
      r.caption = e.getActivityPointsForType(ActivityPointTypeEnum.DUCKET).toString();
    }
    if (this._toolbar.getBoolean("diamonds.enabled")) {
      let a = this._window.findChildByName("diamond_count");
      if (a != null) {
        a.caption = e.getActivityPointsForType(ActivityPointTypeEnum.DIAMONDS).toString();
      }
    } else {
      let a = this._window.findChildByName("diamond_count_button");
      let s = this._window.findChildByName("purse_itemlist");
      if (a != null && s != null) {
        s.removeListItem(a);
      }
    }
  }
  onCreditsBalance = __name((e) => {
    let t = this._window?.findChildByName("credit_count");
    if (t != null) {
      t.caption = e.balance.toString();
    }
  }, "onCreditsBalance");
  onPointBalance = __name((e) => {
    let t = null;
    switch (e.activityPointType) {
      case ActivityPointTypeEnum.DUCKET:
        t = this._window?.findChildByName("ducket_count") ?? null;
        break;
      case ActivityPointTypeEnum.DIAMONDS:
        t = this._window?.findChildByName("diamond_count") ?? null;
        break;
    }
    if (t != null) {
      t.caption = e.balance.toString();
    }
  }, "onPointBalance");
  windowProcedure = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._toolbar == null || this._catalog == null))
      switch ((this._toolbar.windowManager.hideMatchingHint(t.name), t.name)) {
        case "earnings_button":
          this._toolbar.catalog?.openVault();
          break;
        case "hc_join_button":
          this._toolbar.catalog?.openClubCenter();
          break;
        case "help_button":
          this._toolbar.toggleWindowVisibility(PurseAreaExtension.MENU_HELP);
          break;
        case "cinematic_settings_button":
        case "settings_button":
          this._toolbar.toggleSettingVisibility();
          break;
        case "credit_count_button":
          this._catalog.openCreditsHabblet();
          break;
        case "ducket_count_button":
          this._catalog.openCatalogPage(CatalogPageName.CATALOG_PAGE_DUCKETS_INFO);
          break;
        case "diamond_count_button":
          this._catalog.openCatalogPage(CatalogPageName.CATALOG_PAGE_LOYALTY_POINTS_INFO);
          break;
        case "logout_button":
          this._toolbar.reboot();
          break;
      }
  }, "windowProcedure");
  get earningsUnseenIndicator() {
    return this._window?.findChildByName("earnings_unseen_indicator");
  }
};
