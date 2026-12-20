var RoomsTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "RoomsTabPageDecorator");
  }
  _filter = null;
  _personalizedNavigatorEnabled = false;
  refreshCustomContent(e) {
    let childByName = e.getChildByName("rooms_header");
    if (childByName != null) {
      if (this._filter == null || this._filter.disposed) {
        this._filter = childByName.findChildByName("roomCtgFilter");
        this.prepareRoomCategories();
        this._filter?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      }
      childByName.visible = true;
    }
  }
  tabSelected() {
    if (this._filter != null && !this._filter.disposed) {
      this._filter.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      this._filter.selection = this.defaultSelection;
      this._filter.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
    }
  }
  refreshFooter(e) {
    this._navigator.officialRoomEntryManager?.refreshAdFooter(e);
  }
  navigatorOpenedWhileInTab() {
    this.startSearch();
  }
  get filterCategory() {
    return this._filter == null || this._filter.disposed
      ? null
      : this._filter.enumerateSelection()[this._filter.selection];
  }
  setSubSelection(e) {}
  processSearchParam(e) {
    return e;
  }
  prepareRoomCategories() {
    if (this._filter == null || this._filter.disposed) return;
    let e = [
      this._navigator.getText("navigator.navisel.popularrooms"),
      this._navigator.getText("navigator.navisel.highestscore"),
    ];
    this._personalizedNavigatorEnabled =
      this._navigator.getProperty("navigator.2014.personalized.navigator") === "true";
    if (this._personalizedNavigatorEnabled) {
      e.push(this._navigator.getText("navigator.navisel.recommendedrooms"));
    }
    for (let t of this._navigator.data.visibleCategories) e.push(t.nodeName);
    this._filter.populate(e);
    this._filter.selection = this.defaultSelection;
  }
  get defaultSelection() {
    return this._personalizedNavigatorEnabled ? 2 : 0;
  }
  onFilterSelected = __name(() => {
    this.startSearch();
  }, "onFilterSelected");
  startSearch() {
    let e = this._filter != null && !this._filter.disposed ? this._filter.selection : this.defaultSelection;
    if (e === 0) this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_POPULAR_ROOMS);
    else if (e === 1)
      this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE);
    else if (e === 2 && this._personalizedNavigatorEnabled)
      this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_RECOMMENDED_ROOMS);
    else {
      let t = 2;
      if (this._personalizedNavigatorEnabled) {
        t++;
      }
      let r = this._navigator.data.visibleCategories[e - t];
      if (r == null) return;
      this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ROOMS, Tabs.SEARCHTYPE_POPULAR_ROOMS, `${r.nodeId}`);
    }
    if (this._filter != null && !this._filter.disposed) {
      this._navigator.trackNavigationDataPoint(
        this._filter.enumerateSelection()[this._filter.selection],
        "category.view",
      );
    }
  }
};
