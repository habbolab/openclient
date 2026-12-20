var CategoriesTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "CategoriesTabPageDecorator");
  }
  refreshCustomContent(e) {}
  tabSelected() {}
  refreshFooter(e) {}
  setSubSelection(e) {}
  navigatorOpenedWhileInTab() {
    this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_CATEGORIES, Tabs.SEARCHTYPE_CATEGORIES);
  }
  get filterCategory() {
    return null;
  }
  processSearchParam(e) {
    return "";
  }
};
