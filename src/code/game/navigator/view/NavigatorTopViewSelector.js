var NavigatorTopViewSelector = class {
  static {
    __name(this, "TopViewSelector");
  }
  _navigator;
  _template = null;
  _tabContext = null;
  constructor(navigator) {
    this._navigator = navigator;
  }
  set template(template) {
    this._template = template;
  }
  set tabContext(tabContext) {
    this._tabContext = tabContext;
  }
  refresh() {
    if (!this._tabContext || !this._template) return;
    this.clearTabs();
    let topLevelSearches = this._navigator.contextContainer.getTopLevelSearches();
    for (let i = 0; i < topLevelSearches.length; i++) {
      let topLevelSearch = topLevelSearches[i];
      let tabItem = this._template.clone();
      tabItem.caption = `\${navigator.toplevelview.${topLevelSearch}}`;
      tabItem.id = i;
      tabItem.procedure = this.topViewSelectorButtonProcedure.bind(this);
      this._tabContext.addTabItem(tabItem);
    }
  }
  selectTabByIndex(index) {
    let tabItem = this._tabContext?.getTabItemAt(index);
    if (tabItem) {
      this._tabContext?.selector?.setSelected(tabItem);
    }
  }
  clearTabs() {
    if (this._tabContext)
      for (; this._tabContext.numTabItems > 0;) {
        let tabItem = this._tabContext.getTabItemAt(0);
        if (!tabItem) break;
        this._tabContext.removeTabItem(tabItem);
      }
  }
  topViewSelectorButtonProcedure(windowEvent, targetWindow) {
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let topLevelSearches = this._navigator.contextContainer.getTopLevelSearches();
    if (topLevelSearches.length > targetWindow.id) {
      this._navigator.performSearch(
        topLevelSearches[targetWindow.id],
        "",
        this._navigator.view.getCurrentFilterText() ?? "",
      );
    }
  }
};
