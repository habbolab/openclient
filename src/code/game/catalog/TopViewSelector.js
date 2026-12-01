var TopViewSelector = class {
  constructor(e, t) {
    this._catalog = e;
    this._tabContext = t;
    let r = this._tabContext.getTabItemAt(0)?.clone();
    if (r == null) throw new Error("TopViewSelector requires a tab template.");
    this._template = r;
    this._tabContext.removeTabItem(r);
  }
  static {
    __name(this, "TopViewSelector");
  }
  _template;
  addTabItem(e) {
    let t = this._template.clone();
    t.caption = e.localization;
    t.name = e.pageName;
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
    for (let e = 0; e < this._tabContext.numTabItems; e++) {
      let t = this._tabContext.getTabItemAt(e);
      let r = t?.parent;
      if (t != null && r != null) {
        t.width = r.width / this._tabContext.numTabItems;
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
  selectTabButton(e) {
    let t = this._catalog.getNodeByName(e.name);
    if (t != null) {
      this._catalog.showNodeContent(t);
    }
  }
};
