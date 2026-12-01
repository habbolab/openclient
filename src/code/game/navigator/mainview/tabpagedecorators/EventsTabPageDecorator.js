var EventsTabPageDecorator = class {
  constructor(e) {
    this._navigator = e;
  }
  static {
    __name(this, "EventsTabPageDecorator");
  }
  _filter = null;
  refreshCustomContent(e) {
    let t = e.getChildByName("room_ad_header");
    if (t != null) {
      if (this._filter == null || this._filter.disposed) {
        this._filter = t.getChildByName("roomAdFilter");
        this.prepareFilter();
        this._filter?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      }
      t.visible = true;
    }
  }
  tabSelected() {
    if (this._filter != null && !this._filter.disposed) {
      this._filter.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      this._filter.selection = 0;
      this._filter.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
    }
  }
  refreshFooter(e) {
    let t = e.getChildByName("room_ads_footer");
    t?.findChildByName("get_event_but")?.addEventListener(WindowMouseEvent.CLICK, this.onGetEventClick);
    if (t != null) {
      t.visible = true;
    }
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
  prepareFilter() {
    if (!(this._filter == null || this._filter.disposed)) {
      this._filter.populate([
        this._navigator.getText("navigator.roomad.topads"),
        this._navigator.getText("navigator.roomad.newads"),
      ]);
      this._filter.selection = 0;
    }
  }
  onFilterSelected = __name(() => {
    this.startSearch();
  }, "onFilterSelected");
  onGetEventClick = __name((e) => {
    this._navigator.openCatalogRoomAdsPage();
  }, "onGetEventClick");
  startSearch() {
    let e =
      this._filter != null && !this._filter.disposed
        ? this.getSearchType(this._filter.selection)
        : Tabs.SEARCHTYPE_TOP_PROMOTIONS;
    this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_EVENTS, e);
  }
  getSearchType(e) {
    switch (e) {
      case 0:
        return Tabs.SEARCHTYPE_TOP_PROMOTIONS;
      case 1:
        return Tabs.SEARCHTYPE_NEW_ROOM_ADS;
      default:
        return 0;
    }
  }
};
