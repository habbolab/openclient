var HabbiconTabView = class {
  constructor(window, tabSelectedCallback) {
    this._window = window;
    this._tabSelectedCallback = tabSelectedCallback;
    this.tabAllSets.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
    this.tabOwned.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
    this.tabFavourited.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabButtonSelected);
  }
  static {
    __name(this, "HabbiconTabView");
  }
  _activeMode = null;
  _disposed = false;
  select(activeMode) {
    let tabByMode = this.getTabByMode(activeMode);
    if (!(tabByMode == null || activeMode === this._activeMode)) {
      this._activeMode = activeMode;
      if (this.tabContext.selector.getSelected() !== tabByMode) {
        this.tabContext.selector.setSelected(tabByMode);
      }
    }
  }
  onTabButtonSelected = __name((event) => {
    let modeByTab = this.getModeByTab(event.target);
    if (!(modeByTab == null || modeByTab === this._activeMode)) {
      this._activeMode = modeByTab;
      this._tabSelectedCallback(modeByTab);
    }
  }, "onTabButtonSelected");
  getModeByTab(windowModel) {
    switch (windowModel.name) {
      case "tab_all_sets":
        return HabbiconTabMode.ALL_SETS;
      case "tab_owned":
        return HabbiconTabMode.OWNED;
      case "tab_favourited":
        return HabbiconTabMode.FAVOURITES;
    }
    return null;
  }
  getTabByMode(mode) {
    switch (mode) {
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
