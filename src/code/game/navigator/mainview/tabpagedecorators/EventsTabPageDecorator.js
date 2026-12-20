var EventsTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "EventsTabPageDecorator");
  }
  _filter = null;
  refreshCustomContent(container) {
    let roomAdHeader = container.getChildByName("room_ad_header");
    if (roomAdHeader != null) {
      if (this._filter == null || this._filter.disposed) {
        this._filter = roomAdHeader.getChildByName("roomAdFilter");
        this.prepareFilter();
        this._filter?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      }
      roomAdHeader.visible = true;
    }
  }
  tabSelected() {
    if (this._filter != null && !this._filter.disposed) {
      this._filter.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      this._filter.selection = 0;
      this._filter.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
    }
  }
  refreshFooter(container) {
    let roomAdsFooter = container.getChildByName("room_ads_footer");
    roomAdsFooter?.findChildByName("get_event_but")?.addEventListener(WindowMouseEvent.CLICK, this.onGetEventClick);
    if (roomAdsFooter != null) {
      roomAdsFooter.visible = true;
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
  setSubSelection(searchType) {}
  processSearchParam(searchParam) {
    return searchParam;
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
  onGetEventClick = __name((event) => {
    this._navigator.openCatalogRoomAdsPage();
  }, "onGetEventClick");
  startSearch() {
    let searchType =
      this._filter != null && !this._filter.disposed
        ? this.getSearchType(this._filter.selection)
        : Tabs.SEARCHTYPE_TOP_PROMOTIONS;
    this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_EVENTS, searchType);
  }
  getSearchType(selection) {
    switch (selection) {
      case 0:
        return Tabs.SEARCHTYPE_TOP_PROMOTIONS;
      case 1:
        return Tabs.SEARCHTYPE_NEW_ROOM_ADS;
      default:
        return 0;
    }
  }
};
