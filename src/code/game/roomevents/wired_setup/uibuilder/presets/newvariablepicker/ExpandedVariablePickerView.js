var ExpandedVariablePickerView = class {
  constructor(e, t) {
    this._picker = e;
    this._window = t;
    this._tabButtonTemplate = this.buttonList.removeListItemAt(0);
    this._overviewTemplate = this.contentBox.removeChild(this.contentBox.getChildByName("variable_overview_template"));
    this.contentBox.removeChild(this.contentBox.getChildByName("node_template"));
    this._configs = new TabButtonConfigs(this._picker);
    this._tabButtons = [];
    this.expandedWindow.width = this._picker.window.width;
    let r = (this.expandedWindow.width - 3) / this._configs.tabButtons.length;
    let a = r % this._configs.tabButtons.length;
    for (let s of this._configs.tabButtons) {
      let o = 0;
      if (a > 0) {
        o += 1;
        a -= 1;
      }
      let d = new TabButtonView(this, s, r + o);
      this._tabButtons.push(d);
      this.buttonList.addListItem(d.window);
    }
  }
  static {
    __name(this, "ExpandedVariablePickerView");
  }
  _tabButtonTemplate;
  _overviewTemplate;
  _tabButtons;
  _configs;
  _selectedTab = null;
  _activeItemsView = null;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get roomEvents() {
    return this._picker.roomEvents;
  }
  get selectedTab() {
    return this._selectedTab;
  }
  get activeItemsView() {
    return this._activeItemsView;
  }
  get tabButtonTemplate() {
    return this._tabButtonTemplate;
  }
  get overviewTemplate() {
    return this._overviewTemplate;
  }
  get window() {
    return this._window;
  }
  onHide() {
    if (this._activeItemsView != null) {
      this.contentBox.removeChild(this._activeItemsView.window);
      this._activeItemsView.dispose();
      this._activeItemsView = null;
    }
  }
  onVisible() {
    this.loadTab(this._selectedTab.tabConfig);
  }
  tabById(e) {
    for (let t of this._tabButtons) if (t.tabConfig.tabId === e) return t;
    return null;
  }
  selectTab(e, t = false) {
    if (this._selectedTab === e) {
      if (t && this._selectedTab != null) {
        this.loadTab(this._selectedTab.tabConfig);
      }
      return;
    }
    if (this._selectedTab != null) {
      this._selectedTab.active = false;
      this._selectedTab = null;
    }
    if (e != null) {
      this._selectedTab = e;
      this._selectedTab.active = true;
      this.loadTab(this._selectedTab.tabConfig);
    }
    this._picker.inputField.focus();
  }
  loadTab(e) {
    if (this._activeItemsView != null) {
      this.contentBox.removeChild(this._activeItemsView.window);
      this._activeItemsView.dispose();
      this._activeItemsView = null;
    }
    let t = e.filteredVariables();
    if (t.childrenCount === 0) {
      this.emptyContainer.visible = true;
      this.contentBox.height = this.emptyContainer.height;
    } else {
      this.emptyContainer.visible = false;
      this._activeItemsView = new VariableNodeListView(this._picker, t.children, this.contentBox.width, true);
      this.contentBox.addChild(this._activeItemsView.window);
      this.contentBox.height = this._activeItemsView.window.height;
    }
  }
  dispose() {
    if (!this._disposed) {
      this.buttonList.removeListItems();
      for (let e of this._tabButtons) e.dispose();
      if (this._activeItemsView != null) {
        this._activeItemsView.dispose();
        this._activeItemsView = null;
      }
      this._tabButtons = null;
      this._picker = null;
      this._window = null;
      this._tabButtonTemplate = null;
      this._configs = null;
      this._selectedTab = null;
      this._disposed = true;
    }
  }
  get buttonList() {
    return this._window.findChildByName("button_list");
  }
  get expandedWindow() {
    return this._window.findChildByName("expanded_view");
  }
  get contentBox() {
    return this._window.findChildByName("content_box");
  }
  get emptyContainer() {
    return this._window.findChildByName("empty_container");
  }
};
