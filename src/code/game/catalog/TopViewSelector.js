var TopViewSelector = class {
  constructor(catalog, tabContext) {
    this._catalog = catalog;
    this._tabContext = tabContext;
    let r = this._tabContext.getTabItemAt(0)?.clone();
    if (r == null) throw new Error("TopViewSelector requires a tab template.");
    this._template = r;
    this._tabContext.removeTabItem(r);
  }
  static {
    __name(this, "TopViewSelector");
  }
  _template;
  addTabItem(catalogNode) {
    let t = this._template.clone();
    t.caption = catalogNode.localization;
    t.name = catalogNode.pageName;
    t.procedure = this.topViewSelectorButtonProcedure;
    this._tabContext.addTabItem(t);
    this.alignTabs();
  }
  clearTabs() {
    for (; this._tabContext.numTabItems > 0;) {
      let e = this._tabContext.getTabItemAt(0);
      if (e == null) break;
      this._tabContext.removeTabItem(e);
    }
  }
  selectTabByIndex(e) {
    let t = this._tabContext.getTabItemAt(e);
    if (t != null) {
      this._tabContext.selector?.setSelected(t);
      this.selectTabButton(t);
    }
  }
  alignTabs() {
    for (let i = 0; i < this._tabContext.numTabItems; i++) {
      let t = this._tabContext.getTabItemAt(i);
      let parent = t?.parent;
      if (t != null && parent != null) {
        t.width = parent.width / this._tabContext.numTabItems;
      }
    }
  }
  topViewSelectorButtonProcedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let r = t;
      if (r != null) {
        this.selectTabButton(r);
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
