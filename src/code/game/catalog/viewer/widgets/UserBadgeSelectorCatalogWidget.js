var UserBadgeSelectorCatalogWidget = class UserBadgeSelectorCatalogWidget extends CatalogWidget {
  constructor(widgetWindow, catalog) {
    super(widgetWindow);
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
    let badgeGridItem = this.page?.viewer.catalog?.assets.getAssetByName("badgeGridItem");
    this._gridItemLayout = badgeGridItem?.content ?? null;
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
    for (let badgeId of this._allBadgeIds) this._badgeSearchTexts[badgeId] = this.buildBadgeSearchText(badgeId);
  }
  resetBadgeSelectorGrid() {
    if (this._itemGrid == null) return;
    this._itemGrid.destroyGridItems();
    let index = 0;
    for (let badgeId of this._filteredBadgeIds) this._itemGrid.addGridItem(this.createGridItem(badgeId, index++));
    this.restoreSelectionState();
  }
  onWidgetsInitialized = __name((event) => {
    let offer = this.page?.offers[0] ?? null;
    if (offer != null) {
      this.events?.dispatchEvent?.(new CatalogWidgetEvent(CatalogWidgetEventEnum.EXTRA_PARAM_REQUIRED_FOR_BUY));
      this.events?.dispatchEvent?.(new SelectProductEvent(offer));
    }
  }, "onWidgetsInitialized");
  createGridItem(badgeId, index) {
    let gridItem = this.page?.viewer.catalog?.windowManager.buildFromXML(this._gridItemLayout);
    if (gridItem == null) throw new Error("Badge grid item template is missing.");
    let widget = gridItem.findChildByName("badgeWidget")?.widget;
    if (widget != null) {
      widget.type = BadgeImageTypeEnum.NORMAL;
      widget.badgeId = badgeId;
    }
    gridItem.id = index;
    gridItem.name = UserBadgeSelectorCatalogWidget.BADGE_GRID_ITEM_NAME;
    gridItem.procedure = this.badgeGridItemWindowProc;
    return gridItem;
  }
  setBadgeGridItemSelectionBg(index, selected) {
    let background = this._itemGrid?.getGridItemAt(index)?.findChildByName("bg");
    if (background != null) {
      background.style = selected ? 0 : 2;
    }
  }
  restoreSelectionState() {
    if (this._selectedBadgeId == null || this._filteredBadgeIds == null) return;
    let index = this._filteredBadgeIds.indexOf(this._selectedBadgeId);
    if (index >= 0) {
      this.setBadgeGridItemSelectionBg(index, true);
    }
  }
  clearSelectedBadge(dispatchEvents = true) {
    if (this._selectedBadgeId != null && this._filteredBadgeIds != null) {
      let index = this._filteredBadgeIds.indexOf(this._selectedBadgeId);
      if (index >= 0) {
        this.setBadgeGridItemSelectionBg(index, false);
      }
    }
    this._selectedBadgeId = null;
    if (dispatchEvents) {
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(""));
      this.page?.dispatchWidgetEvent?.(new SetRoomPreviewerStuffDataEvent(this.getPreviewerStuffData("")));
    }
  }
  setSelectedBadgeByIndex(index) {
    if (!(this._filteredBadgeIds == null || index < 0 || index >= this._filteredBadgeIds.length)) {
      if (this._selectedBadgeId != null) {
        let index = this._filteredBadgeIds.indexOf(this._selectedBadgeId);
        if (index >= 0) {
          this.setBadgeGridItemSelectionBg(index, false);
        }
      }
      this._selectedBadgeId = this._filteredBadgeIds[index] ?? null;
      this.setBadgeGridItemSelectionBg(index, true);
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(this._selectedBadgeId ?? ""));
      this.page?.dispatchWidgetEvent?.(
        new SetRoomPreviewerStuffDataEvent(this.getPreviewerStuffData(this._selectedBadgeId)),
      );
    }
  }
  getBadgeGridItemWindow(windowModel) {
    let currentWindow = windowModel;
    for (; currentWindow != null;) {
      if (currentWindow.name === UserBadgeSelectorCatalogWidget.BADGE_GRID_ITEM_NAME) return currentWindow;
      currentWindow = currentWindow.parent;
    }
    return null;
  }
  badgeGridItemWindowProc = __name((event, targetWindow) => {
    if (event.type !== WindowMouseEvent.CLICK) return;
    let badgeGridItemWindow = this.getBadgeGridItemWindow(targetWindow);
    if (badgeGridItemWindow != null) {
      this.setSelectedBadgeByIndex(badgeGridItemWindow.id);
    }
  }, "badgeGridItemWindowProc");
  getPreviewerStuffData(badgeId) {
    let stuffArray = ["0", badgeId ?? "", "", ""];
    let stringArrayStuffData = new StringArrayStuffData();
    stringArrayStuffData.setArray(stuffArray);
    return stringArrayStuffData;
  }
  onWidgetEvent = __name((event, target) => {
    target ??= event.target;
    if (event.type === WindowMouseEvent.CLICK) {
      if (target?.name === "search_placeholder") {
        this.focusSearchInput();
      } else {
        if (target?.name === "cancel_search_btn" || target?.parent?.name === "cancel_search_btn") {
          this.clearSearch();
        }
      }
    } else if (event.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let searchInput = target;
      if (searchInput == null || searchInput.name !== "search_input") return;
      if (searchInput.text.length > UserBadgeSelectorCatalogWidget.MAX_SEARCH_STRING_LENGTH) {
        searchInput.text = searchInput.text.substring(0, UserBadgeSelectorCatalogWidget.MAX_SEARCH_STRING_LENGTH);
      }
      searchInput.scrollH = 0;
      this._searchText = this.normalizeSearchText(searchInput.text);
      this.applyBadgeFilter();
      this.updateSearchUiState();
    } else if (
      event.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN &&
      target?.name === "search_input" &&
      event?.keyCode === 27
    ) {
      this.clearSearch();
    }
  }, "onWidgetEvent");
  focusSearchInput() {
    let searchInput = this._window?.findChildByName("search_input");
    if (searchInput != null) {
      searchInput.focus();
      searchInput.setSelection(0, searchInput.text.length);
    }
  }
  clearSearch() {
    let searchInput = this._window?.findChildByName("search_input");
    if (searchInput != null) {
      searchInput.text = "";
      searchInput.scrollH = 0;
    }
    this._searchText = "";
    this.applyBadgeFilter();
    this.updateSearchUiState();
  }
  applyBadgeFilter(clearSelection = true) {
    this._filteredBadgeIds = [];
    for (let badgeId of this._allBadgeIds)
      if (this.matchesSearch(badgeId)) {
        this._filteredBadgeIds.push(badgeId);
      }
    if (clearSelection && this._selectedBadgeId != null && !this._filteredBadgeIds.includes(this._selectedBadgeId)) {
      this.clearSelectedBadge();
    }
    this.resetBadgeSelectorGrid();
  }
  matchesSearch(badgeId) {
    return this._searchText === "" ? true : (this._badgeSearchTexts?.[badgeId] ?? "").indexOf(this._searchText) >= 0;
  }
  buildBadgeSearchText(badgeId) {
    return badgeId == null || this._catalog == null || this._catalog.localization == null
      ? ""
      : this.normalizeSearchText(
          `${badgeId} ${this._catalog.localization.getBadgeName(badgeId)} ${this._catalog.localization.getBadgeDesc(badgeId)}`,
        );
  }
  normalizeSearchText(text) {
    return text == null ? "" : text.toLowerCase();
  }
  updateSearchUiState() {
    if (this._window == null) return;
    let searchInput = this._window.findChildByName("search_input");
    let searchPlaceholder = this._window.findChildByName("search_placeholder");
    let cancelSearchButton = this._window.findChildByName("cancel_search_btn");
    let hasSearchText = searchInput != null && searchInput.text.length > 0;
    if (searchPlaceholder != null) {
      searchPlaceholder.visible = !hasSearchText;
    }
    if (cancelSearchButton != null) {
      cancelSearchButton.visible = hasSearchText;
    }
  }
  onUserBadgesUpdated = __name((event) => {
    this.refreshBadgeData();
    this.applyBadgeFilter();
    this.updateSearchUiState();
  }, "onUserBadgesUpdated");
};
