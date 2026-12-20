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
      let r = topLevelSearches[i];
      let a = this._template.clone();
      a.caption = `\${navigator.toplevelview.${r}}`;
      a.id = i;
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
    let topLevelSearches = this._navigator.contextContainer.getTopLevelSearches();
    if (topLevelSearches.length > t.id) {
      this._navigator.performSearch(topLevelSearches[t.id], "", this._navigator.view.getCurrentFilterText() ?? "");
    }
  }
};
