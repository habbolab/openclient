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
  constructor(toolbar, catalog) {
    this._toolbar = toolbar;
    this._catalog = catalog;
    this._window = toolbar.windowManager.buildFromXML(toolbar.assets.getAssetByName("purse_xml")?.content);
    if (this._window == null) throw new Error("Failed to construct purse area from XML.");
    this._window.procedure = this.windowProcedure;
    this._clubArea = this._window.findChildByName("settings_button").clone();
    this._clubArea.name = "cinematic_settings_button";
    this._clubArea.x = this._window.width - this._clubArea.width;
    this._clubArea.y = 0;
    this._clubArea.procedure = this._window.procedure;
    this._window.addChild(this._clubArea);
    this._r640fa8c1e63732(toolbar.roomEngine?._rcd3705bdcee63e ?? false);
    this._rc374f89d01cfaf = new PurseClubArea(toolbar, this._window);
    this._catalog.events?.addEventListener?.(PurseEvent.CREDIT_BALANCE, this.onCreditsBalance);
    this._catalog.events?.addEventListener?.(PurseEvent.ACTIVITY_POINT_BALANCE, this.onPointBalance);
    this.updateCreditAndPointValues();
    toolbar.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.PURSE,
      this._window,
      ExtensionFixedSlotsEnum.SLOT_PURSE,
    );
    let creditCount = this._window.findChildByName("credit_count");
    if (creditCount != null) {
      toolbar.windowManager.registerHintWindow("credit_count", creditCount);
    }
    this.refreshIndicators();
  }
  _r640fa8c1e63732(showClubArea) {
    let purseContents = this._window?.findChildByName("purse_contents");
    if (!(this._window == null || purseContents == null)) {
      purseContents.visible = !showClubArea;
      this._clubArea.visible = showClubArea;
      this._window.height = showClubArea ? this._clubArea.height : purseContents.height;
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
  getIconLocation(iconName) {
    let childByName = this._window?.findChildByName(iconName);
    if (childByName != null && this._window != null) {
      let rectangle = childByName.rectangle;
      rectangle.x += this._window.desktop.width - this._window.width;
      rectangle.y += this._window.y;
      return rectangle;
    }
    return null;
  }
  getIcon(iconName) {
    return this._window?.findChildByName(iconName) ?? null;
  }
  refreshIndicators() {
    let showingIndicator = this._catalog?.earnings.showingIndicator ?? false;
    if (this.earningsUnseenIndicator != null) {
      this.earningsUnseenIndicator.visible = showingIndicator;
    }
  }
  updateCreditAndPointValues() {
    if (this._catalog == null || this._window == null || this._toolbar == null) return;
    let purse = this._catalog.getPurse();
    let creditCount = this._window.findChildByName("credit_count");
    if (creditCount != null) {
      creditCount.caption = purse.credits.toString();
    }
    let ducketCount = this._window.findChildByName("ducket_count");
    if (ducketCount != null) {
      ducketCount.caption = purse.getActivityPointsForType(ActivityPointTypeEnum.DUCKET).toString();
    }
    if (this._toolbar.getBoolean("diamonds.enabled")) {
      let diamondCount = this._window.findChildByName("diamond_count");
      if (diamondCount != null) {
        diamondCount.caption = purse.getActivityPointsForType(ActivityPointTypeEnum.DIAMONDS).toString();
      }
    } else {
      let diamondCountButton = this._window.findChildByName("diamond_count_button");
      let purseItemlist = this._window.findChildByName("purse_itemlist");
      if (diamondCountButton != null && purseItemlist != null) {
        purseItemlist.removeListItem(diamondCountButton);
      }
    }
  }
  onCreditsBalance = __name((purseEvent) => {
    let creditCount = this._window?.findChildByName("credit_count");
    if (creditCount != null) {
      creditCount.caption = purseEvent.balance.toString();
    }
  }, "onCreditsBalance");
  onPointBalance = __name((purseEvent) => {
    let pointCountWindow = null;
    switch (purseEvent.activityPointType) {
      case ActivityPointTypeEnum.DUCKET:
        pointCountWindow = this._window?.findChildByName("ducket_count") ?? null;
        break;
      case ActivityPointTypeEnum.DIAMONDS:
        pointCountWindow = this._window?.findChildByName("diamond_count") ?? null;
        break;
    }
    if (pointCountWindow != null) {
      pointCountWindow.caption = purseEvent.balance.toString();
    }
  }, "onPointBalance");
  windowProcedure = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._toolbar == null || this._catalog == null))
      switch ((this._toolbar.windowManager.hideMatchingHint(targetWindow.name), targetWindow.name)) {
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
