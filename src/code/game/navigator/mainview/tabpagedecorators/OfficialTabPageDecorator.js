var OfficialTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "OfficialTabPageDecorator");
  }
  refreshCustomContent(e) {}
  tabSelected() {}
  refreshFooter(e) {
    this._navigator.officialRoomEntryManager?.refreshAdFooter(e);
  }
  navigatorOpenedWhileInTab() {
    this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_OFFICIAL, Tabs.SEARCHTYPE_OFFICIALROOMS, "-1", 4);
  }
  get filterCategory() {
    return null;
  }
  setSubSelection(e) {}
  processSearchParam(e) {
    return e;
  }
};
