var TopViewSelector = class {
  constructor(catalog, tabContext) {
    this._catalog = catalog;
    this._tabContext = tabContext;
    let tabTemplate = this._tabContext.getTabItemAt(0)?.clone();
    if (tabTemplate == null) throw new Error("TopViewSelector requires a tab template.");
    this._template = tabTemplate;
    this._tabContext.removeTabItem(tabTemplate);
  }
  static {
    __name(this, "TopViewSelector");
  }
  _template;
  addTabItem(catalogNode) {
    let tabItem = this._template.clone();
    tabItem.caption = catalogNode.localization;
    tabItem.name = catalogNode.pageName;
    tabItem.procedure = this.topViewSelectorButtonProcedure;
    this._tabContext.addTabItem(tabItem);
    this.alignTabs();
  }
  clearTabs() {
    for (; this._tabContext.numTabItems > 0;) {
      let tabItem = this._tabContext.getTabItemAt(0);
      if (tabItem == null) break;
      this._tabContext.removeTabItem(tabItem);
    }
  }
  selectTabByIndex(tabIndex) {
    let tabItem = this._tabContext.getTabItemAt(tabIndex);
    if (tabItem != null) {
      this._tabContext.selector?.setSelected(tabItem);
      this.selectTabButton(tabItem);
    }
  }
  alignTabs() {
    for (let i = 0; i < this._tabContext.numTabItems; i++) {
      let tabItem = this._tabContext.getTabItemAt(i);
      let parent = tabItem?.parent;
      if (tabItem != null && parent != null) {
        tabItem.width = parent.width / this._tabContext.numTabItems;
      }
    }
  }
  topViewSelectorButtonProcedure = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK) {
      let tabButton = window;
      if (tabButton != null) {
        this.selectTabButton(tabButton);
      }
    }
  }, "topViewSelectorButtonProcedure");
  selectTabButton(tabButtonWindow) {
    let nodeByName = this._catalog.getNodeByName(tabButtonWindow.name);
    if (nodeByName != null) {
      this._catalog.showNodeContent(nodeByName);
    }
  }
};
