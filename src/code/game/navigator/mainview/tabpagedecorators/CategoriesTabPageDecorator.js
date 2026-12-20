var CategoriesTabPageDecorator = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "CategoriesTabPageDecorator");
  }
  refreshCustomContent(container) {}
  tabSelected() {}
  refreshFooter(container) {}
  setSubSelection(searchType) {}
  navigatorOpenedWhileInTab() {
    this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_CATEGORIES, Tabs.SEARCHTYPE_CATEGORIES);
  }
  get filterCategory() {
    return null;
  }
  processSearchParam(searchParam) {
    return "";
  }
};
