var OfficialTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "OfficialTabPageDecorator");
  }
  refreshCustomContent(container) {}
  tabSelected() {}
  refreshFooter(container) {
    this._navigator.officialRoomEntryManager?.refreshAdFooter(container);
  }
  navigatorOpenedWhileInTab() {
    this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_OFFICIAL, Tabs.SEARCHTYPE_OFFICIALROOMS, "-1", 4);
  }
  get filterCategory() {
    return null;
  }
  setSubSelection(searchType) {}
  processSearchParam(searchParam) {
    return searchParam;
  }
};
