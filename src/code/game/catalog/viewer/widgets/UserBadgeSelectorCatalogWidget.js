var UserBadgeSelectorCatalogWidget = class UserBadgeSelectorCatalogWidget extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
    this._excludedBadges = this._catalog?.getProperty("badge.display.excluded.badgeCodes").split(",") ?? [];
  }
  static {
    __name(this, "UserBadgeSelectorCatalogWidget");
  }
  static BADGE_GRID_ITEM_NAME = "badgeGridItem";
  static MAX_SEARCH_STRING_LENGTH = 40;
  _itemGrid = null;
  _gridItemLayout = null;
  _selectedBadgeId = null;
  _badgesMessageEvent = null;
  _excludedBadges = [];
  _allBadgeIds = [];
  _filteredBadgeIds = [];
  _searchText = "";
  _badgeSearchTexts = null;
  init() {
    if (!super.init()) return false;
    this._itemGrid = this._window?.findChildByName("badgeGrid");
    let assetByName = this.page?.viewer.catalog?.assets.getAssetByName("badgeGridItem");
    this._gridItemLayout = assetByName?.content ?? null;
    if (this._window != null) {
      this._window.procedure = this.onWidgetEvent;
    }
    this.refreshBadgeData();
    this.applyBadgeFilter(false);
    this.updateSearchUiState();
    this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    this._badgesMessageEvent = new BadgesEvent(this.onUserBadgesUpdated);
    this._catalog?.connection?.addMessageEvent(this._badgesMessageEvent);
    return true;
  }
  dispose() {
    if (this._badgesMessageEvent != null) {
      this._catalog?.connection?.removeMessageEvent(this._badgesMessageEvent);
      this._badgesMessageEvent = null;
    }
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    if (this._window != null && this._window.procedure === this.onWidgetEvent) {
      this._window.procedure = null;
    }
    this._catalog = null;
    this._excludedBadges = [];
    this._allBadgeIds = [];
    this._filteredBadgeIds = [];
    this._badgeSearchTexts = null;
    this._selectedBadgeId = null;
    this._itemGrid = null;
    this._gridItemLayout = null;
    super.dispose();
  }
  refreshBadgeData() {
    this._allBadgeIds = this._catalog?.inventory?.getAllMyBadgeIds(this._excludedBadges) ?? [];
    if (this._selectedBadgeId != null && !this._allBadgeIds.includes(this._selectedBadgeId)) {
      this._selectedBadgeId = null;
    }
    this.rebuildBadgeSearchCache();
  }
  rebuildBadgeSearchCache() {
    this._badgeSearchTexts = {};
    for (let t of this._allBadgeIds) this._badgeSearchTexts[t] = this.buildBadgeSearchText(t);
  }
  resetBadgeSelectorGrid() {
    if (this._itemGrid == null) return;
    this._itemGrid.destroyGridItems();
    let t = 0;
    for (let r of this._filteredBadgeIds) this._itemGrid.addGridItem(this.createGridItem(r, t++));
    this.restoreSelectionState();
  }
  onWidgetsInitialized = __name((t) => {
    let r = this.page?.offers[0] ?? null;
    if (r != null) {
      this.events?.dispatchEvent?.(new CatalogWidgetEvent(CatalogWidgetEventEnum.EXTRA_PARAM_REQUIRED_FOR_BUY));
      this.events?.dispatchEvent?.(new SelectProductEvent(r));
    }
  }, "onWidgetsInitialized");
  createGridItem(t, r) {
    let s = this.page?.viewer.catalog?.windowManager.buildFromXML(this._gridItemLayout);
    if (s == null) throw new Error("Badge grid item template is missing.");
    let widget = s.findChildByName("badgeWidget")?.widget;
    if (widget != null) {
      widget.type = BadgeImageTypeEnum.NORMAL;
      widget.badgeId = t;
    }
    s.id = r;
    s.name = UserBadgeSelectorCatalogWidget.BADGE_GRID_ITEM_NAME;
    s.procedure = this.badgeGridItemWindowProc;
    return s;
  }
  setBadgeGridItemSelectionBg(t, r) {
    let childByName = this._itemGrid?.getGridItemAt(t)?.findChildByName("bg");
    if (childByName != null) {
      childByName.style = r ? 0 : 2;
    }
  }
  restoreSelectionState() {
    if (this._selectedBadgeId == null || this._filteredBadgeIds == null) return;
    let index = this._filteredBadgeIds.indexOf(this._selectedBadgeId);
    if (index >= 0) {
      this.setBadgeGridItemSelectionBg(index, true);
    }
  }
  clearSelectedBadge(t = true) {
    if (this._selectedBadgeId != null && this._filteredBadgeIds != null) {
      let index = this._filteredBadgeIds.indexOf(this._selectedBadgeId);
      if (index >= 0) {
        this.setBadgeGridItemSelectionBg(index, false);
      }
    }
    this._selectedBadgeId = null;
    if (t) {
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(""));
      this.page?.dispatchWidgetEvent?.(new SetRoomPreviewerStuffDataEvent(this.getPreviewerStuffData("")));
    }
  }
  setSelectedBadgeByIndex(t) {
    if (!(this._filteredBadgeIds == null || t < 0 || t >= this._filteredBadgeIds.length)) {
      if (this._selectedBadgeId != null) {
        let index = this._filteredBadgeIds.indexOf(this._selectedBadgeId);
        if (index >= 0) {
          this.setBadgeGridItemSelectionBg(index, false);
        }
      }
      this._selectedBadgeId = this._filteredBadgeIds[t] ?? null;
      this.setBadgeGridItemSelectionBg(t, true);
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(this._selectedBadgeId ?? ""));
      this.page?.dispatchWidgetEvent?.(
        new SetRoomPreviewerStuffDataEvent(this.getPreviewerStuffData(this._selectedBadgeId)),
      );
    }
  }
  getBadgeGridItemWindow(windowModel) {
    let r = windowModel;
    for (; r != null;) {
      if (r.name === UserBadgeSelectorCatalogWidget.BADGE_GRID_ITEM_NAME) return r;
      r = r.parent;
    }
    return null;
  }
  badgeGridItemWindowProc = __name((t, r) => {
    if (t.type !== WindowMouseEvent.CLICK) return;
    let badgeGridItemWindow = this.getBadgeGridItemWindow(r);
    if (badgeGridItemWindow != null) {
      this.setSelectedBadgeByIndex(badgeGridItemWindow.id);
    }
  }, "badgeGridItemWindowProc");
  getPreviewerStuffData(t) {
    let r = ["0", t ?? "", "", ""];
    let stringArrayStuffData = new StringArrayStuffData();
    stringArrayStuffData.setArray(r);
    return stringArrayStuffData;
  }
  onWidgetEvent = __name((t, r) => {
    r ??= t.target;
    if (t.type === WindowMouseEvent.CLICK) {
      if (r?.name === "search_placeholder") {
        this.focusSearchInput();
      } else {
        if (r?.name === "cancel_search_btn" || r?.parent?.name === "cancel_search_btn") {
          this.clearSearch();
        }
      }
    } else if (t.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let a = r;
      if (a == null || a.name !== "search_input") return;
      if (a.text.length > UserBadgeSelectorCatalogWidget.MAX_SEARCH_STRING_LENGTH) {
        a.text = a.text.substring(0, UserBadgeSelectorCatalogWidget.MAX_SEARCH_STRING_LENGTH);
      }
      a.scrollH = 0;
      this._searchText = this.normalizeSearchText(a.text);
      this.applyBadgeFilter();
      this.updateSearchUiState();
    } else if (
      t.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN &&
      r?.name === "search_input" &&
      t?.keyCode === 27
    ) {
      this.clearSearch();
    }
  }, "onWidgetEvent");
  focusSearchInput() {
    let childByName = this._window?.findChildByName("search_input");
    if (childByName != null) {
      childByName.focus();
      childByName.setSelection(0, childByName.text.length);
    }
  }
  clearSearch() {
    let childByName = this._window?.findChildByName("search_input");
    if (childByName != null) {
      childByName.text = "";
      childByName.scrollH = 0;
    }
    this._searchText = "";
    this.applyBadgeFilter();
    this.updateSearchUiState();
  }
  applyBadgeFilter(t = true) {
    this._filteredBadgeIds = [];
    for (let r of this._allBadgeIds)
      if (this.matchesSearch(r)) {
        this._filteredBadgeIds.push(r);
      }
    if (t && this._selectedBadgeId != null && !this._filteredBadgeIds.includes(this._selectedBadgeId)) {
      this.clearSelectedBadge();
    }
    this.resetBadgeSelectorGrid();
  }
  matchesSearch(t) {
    return this._searchText === "" ? true : (this._badgeSearchTexts?.[t] ?? "").indexOf(this._searchText) >= 0;
  }
  buildBadgeSearchText(t) {
    return t == null || this._catalog == null || this._catalog.localization == null
      ? ""
      : this.normalizeSearchText(
          `${t} ${this._catalog.localization.getBadgeName(t)} ${this._catalog.localization.getBadgeDesc(t)}`,
        );
  }
  normalizeSearchText(t) {
    return t == null ? "" : t.toLowerCase();
  }
  updateSearchUiState() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("search_input");
    let childByName2 = this._window.findChildByName("search_placeholder");
    let childByName3 = this._window.findChildByName("cancel_search_btn");
    let s = childByName != null && childByName.text.length > 0;
    if (childByName2 != null) {
      childByName2.visible = !s;
    }
    if (childByName3 != null) {
      childByName3.visible = s;
    }
  }
  onUserBadgesUpdated = __name((t) => {
    this.refreshBadgeData();
    this.applyBadgeFilter();
    this.updateSearchUiState();
  }, "onUserBadgesUpdated");
};
