var HabbiconTabView = class {
  constructor(e, t) {
    this._window = e;
    this._tabSelectedCallback = t;
    this.tabAllSets.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
    this.tabOwned.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
    this.tabFavourited.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
  }
  static {
    __name(this, "HabbiconTabView");
  }
  _activeMode = null;
  _disposed = false;
  select(e) {
    let t = this.getTabByMode(e);
    if (!(t == null || e === this._activeMode)) {
      this._activeMode = e;
      if (this.tabContext.selector.getSelected() !== t) {
        this.tabContext.selector.setSelected(t);
      }
    }
  }
  onTabButtonSelected = __name((e) => {
    let t = this.getModeByTab(e.target);
    if (!(t == null || t === this._activeMode)) {
      this._activeMode = t;
      this._tabSelectedCallback(t);
    }
  }, "onTabButtonSelected");
  getModeByTab(e) {
    switch (e.name) {
      case "tab_all_sets":
        return HabbiconTabMode.ALL_SETS;
      case "tab_owned":
        return HabbiconTabMode.OWNED;
      case "tab_favourited":
        return HabbiconTabMode.FAVOURITES;
    }
    return null;
  }
  getTabByMode(e) {
    switch (e) {
      case HabbiconTabMode.ALL_SETS:
        return this.tabAllSets;
      case HabbiconTabMode.OWNED:
        return this.tabOwned;
      case HabbiconTabMode.FAVOURITES:
        return this.tabFavourited;
    }
    return null;
  }
  dispose() {
    if (!this._disposed) {
      this.tabAllSets.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
      this.tabOwned.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
      this.tabFavourited.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
      this._tabSelectedCallback = null;
      this._activeMode = null;
      this._window = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get tabContext() {
    return this._window.findChildByName("tab_context");
  }
  get tabAllSets() {
    return this._window.findChildByName("tab_all_sets");
  }
  get tabOwned() {
    return this._window.findChildByName("tab_owned");
  }
  get tabFavourited() {
    return this._window.findChildByName("tab_favourited");
  }
};
