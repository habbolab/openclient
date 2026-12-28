var ExpandedVariablePickerView = class {
  constructor(picker, window) {
    this._picker = picker;
    this._window = window;
    this._tabButtonTemplate = this.buttonList.removeListItemAt(0);
    this._overviewTemplate = this.contentBox.removeChild(this.contentBox.getChildByName("variable_overview_template"));
    this.contentBox.removeChild(this.contentBox.getChildByName("node_template"));
    this._configs = new TabButtonConfigs(this._picker);
    this._tabButtons = [];
    this.expandedWindow.width = this._picker.window.width;
    if (this.palette) {
      let tabBackground = this.expandedWindow.findChildByName("tab_background");
      tabBackground.color = this.palette.inactive;
      tabBackground.visible = true;
    }
    let tabWidth = (this.expandedWindow.width - 3) / this._configs.tabButtons.length;
    let remainder = tabWidth % this._configs.tabButtons.length;
    for (let tabConfig of this._configs.tabButtons) {
      let extraWidth = 0;
      if (remainder > 0) {
        extraWidth += 1;
        remainder -= 1;
      }
      let tabButtonView = new TabButtonView(this, tabConfig, tabWidth + extraWidth);
      this._tabButtons.push(tabButtonView);
      this.buttonList.addListItem(tabButtonView.window);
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
  get palette() {
    return this._picker.palette;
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
  tabById(tabId) {
    for (let tabButton of this._tabButtons) if (tabButton.tabConfig.tabId === tabId) return tabButton;
    return null;
  }
  selectTab(selectedTab, reload = false) {
    if (this._selectedTab === selectedTab) {
      if (reload && this._selectedTab != null) {
        this.loadTab(this._selectedTab.tabConfig);
      }
      return;
    }
    if (this._selectedTab != null) {
      this._selectedTab.active = false;
      this._selectedTab = null;
    }
    if (selectedTab != null) {
      this._selectedTab = selectedTab;
      this._selectedTab.active = true;
      this.loadTab(this._selectedTab.tabConfig);
    }
    this._picker.inputField.focus();
  }
  loadTab(tabButtonConfig) {
    if (this._activeItemsView != null) {
      this.contentBox.removeChild(this._activeItemsView.window);
      this._activeItemsView.dispose();
      this._activeItemsView = null;
    }
    let rootNode = tabButtonConfig.filteredVariables();
    if (rootNode.childrenCount === 0) {
      this.emptyContainer.visible = true;
      this.contentBox.height = this.emptyContainer.height;
    } else {
      this.emptyContainer.visible = false;
      this._activeItemsView = new VariableNodeListView(this._picker, rootNode.children, this.contentBox.width, true);
      this.contentBox.addChild(this._activeItemsView.window);
      this.contentBox.height = this._activeItemsView.window.height;
    }
  }
  dispose() {
    if (!this._disposed) {
      this.buttonList.removeListItems();
      for (let tabButton of this._tabButtons) tabButton.dispose();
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
