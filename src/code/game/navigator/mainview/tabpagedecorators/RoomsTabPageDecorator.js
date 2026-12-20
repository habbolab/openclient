var RoomsTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "RoomsTabPageDecorator");
  }
  _filter = null;
  _personalizedNavigatorEnabled = false;
  refreshCustomContent(container) {
    let roomsHeader = container.getChildByName("rooms_header");
    if (roomsHeader != null) {
      if (this._filter == null || this._filter.disposed) {
        this._filter = roomsHeader.findChildByName("roomCtgFilter");
        this.prepareRoomCategories();
        this._filter?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      }
      roomsHeader.visible = true;
    }
  }
  tabSelected() {
    if (this._filter != null && !this._filter.disposed) {
      this._filter.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      this._filter.selection = this.defaultSelection;
      this._filter.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
    }
  }
  refreshFooter(container) {
    this._navigator.officialRoomEntryManager?.refreshAdFooter(container);
  }
  navigatorOpenedWhileInTab() {
    this.startSearch();
  }
  get filterCategory() {
    return this._filter == null || this._filter.disposed
      ? null
      : this._filter.enumerateSelection()[this._filter.selection];
  }
  setSubSelection(searchType) {}
  processSearchParam(searchParam) {
    return searchParam;
  }
  prepareRoomCategories() {
    if (this._filter == null || this._filter.disposed) return;
    let labels = [
      this._navigator.getText("navigator.navisel.popularrooms"),
      this._navigator.getText("navigator.navisel.highestscore"),
    ];
    this._personalizedNavigatorEnabled =
      this._navigator.getProperty("navigator.2014.personalized.navigator") === "true";
    if (this._personalizedNavigatorEnabled) {
      labels.push(this._navigator.getText("navigator.navisel.recommendedrooms"));
    }
    for (let category of this._navigator.data.visibleCategories) labels.push(category.nodeName);
    this._filter.populate(labels);
    this._filter.selection = this.defaultSelection;
  }
  get defaultSelection() {
    return this._personalizedNavigatorEnabled ? 2 : 0;
  }
  onFilterSelected = __name(() => {
    this.startSearch();
  }, "onFilterSelected");
  startSearch() {
    let selection = this._filter != null && !this._filter.disposed ? this._filter.selection : this.defaultSelection;
    if (selection === 0) this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_POPULAR_ROOMS);
    else if (selection === 1)
      this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE);
    else if (selection === 2 && this._personalizedNavigatorEnabled)
      this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_RECOMMENDED_ROOMS);
    else {
      let categoryOffset = 2;
      if (this._personalizedNavigatorEnabled) {
        categoryOffset++;
      }
      let category = this._navigator.data.visibleCategories[selection - categoryOffset];
      if (category == null) return;
      this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_POPULAR_ROOMS, `${category.nodeId}`);
    }
    if (this._filter != null && !this._filter.disposed) {
      this._navigator.trackNavigationDataPoint(
        this._filter.enumerateSelection()[this._filter.selection],
        "category.view",
      );
    }
  }
};
