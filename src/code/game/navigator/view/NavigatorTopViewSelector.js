var NavigatorTopViewSelector = class {
  static {
    __name(this, "TopViewSelector");
  }
  _navigator;
  _template = null;
  _tabContext = null;
  constructor(e) {
    this._navigator = e;
  }
  set template(e) {
    this._template = e;
  }
  set tabContext(e) {
    this._tabContext = e;
  }
  refresh() {
    if (!this._tabContext || !this._template) return;
    this.clearTabs();
    let e = this._navigator.contextContainer.getTopLevelSearches();
    for (let t = 0; t < e.length; t++) {
      let r = e[t];
      let a = this._template.clone();
      a.caption = `\${navigator.toplevelview.${r}}`;
      a.id = t;
      a.procedure = this.topViewSelectorButtonProcedure.bind(this);
      this._tabContext.addTabItem(a);
    }
  }
  selectTabByIndex(e) {
    let t = this._tabContext?.getTabItemAt(e);
    if (t) {
      this._tabContext?.selector?.setSelected(t);
    }
  }
  clearTabs() {
    if (this._tabContext)
      for (; this._tabContext.numTabItems > 0;) {
        let e = this._tabContext.getTabItemAt(0);
        if (!e) break;
        this._tabContext.removeTabItem(e);
      }
  }
  topViewSelectorButtonProcedure(e, t) {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = this._navigator.contextContainer.getTopLevelSearches();
    if (r.length > t.id) {
      this._navigator.performSearch(r[t.id], "", this._navigator.view.getCurrentFilterText() ?? "");
    }
  }
};
