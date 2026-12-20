var WiredMenuView = class WiredMenuView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._tabConfigs = new WiredMenuTabConfigs(this._controller);
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("wired_menu_view_xml").content,
      WiredMenuView.DESKTOP_WINDOW_LAYER,
    );
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
  }
  static {
    __name(this, "WiredMenuView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  _window;
  _tabConfigs;
  _previewerDisposed = false;
  _tabs = null;
  _activeTabId = null;
  _isViewing = false;
  get disposed() {
    return this._previewerDisposed;
  }
  get activeTab() {
    return this.getTabById(this._activeTabId);
  }
  get activeTabId() {
    return this._activeTabId;
  }
  get window() {
    return this._window;
  }
  get loadingContainer() {
    return this._window.findChildByName("loading_view");
  }
  initialize() {
    this.initializeTabs();
  }
  show() {
    if (this._windowManager != null && this._window != null && this._window.parent == null) {
      let desktop = this._windowManager.getDesktop(WiredMenuView.DESKTOP_WINDOW_LAYER);
      desktop?.addChild(this._window);
    }
    if (!this._isViewing) {
      this.activeTab.startViewing();
      this._isViewing = true;
    }
    this._window.activate();
  }
  isShowing() {
    return this._windowManager != null && this._window != null && this._window.parent != null;
  }
  hide() {
    if (!this.isShowing()) return;
    let desktop = this._windowManager.getDesktop(WiredMenuView.DESKTOP_WINDOW_LAYER);
    desktop?.removeChild(this._window);
    if (this._isViewing) {
      this.activeTab.stopViewing();
      this._isViewing = false;
    }
  }
  permissionsUpdated() {
    for (let tab of this._tabs?.values() ?? []) tab.permissionsUpdated();
  }
  selectTab(tabId) {
    let tabConfigById = this.getTabConfigById(tabId);
    if (!(tabConfigById == null || !tabConfigById.isEnabled)) {
      this.tabContext.selector?.setSelected(this._window.findChildByName(tabConfigById.tabButtonName));
    }
  }
  dispose() {
    if (!this._previewerDisposed) {
      this.hide();
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
      for (let tabConfig of this.tabConfigs) {
        let tabById = this.getTabById(tabConfig.id);
        if (tabById != null) {
          if (tabConfig.id === this._activeTabId) {
            if (this._isViewing) {
              tabById.stopViewing();
            }
            tabById.setTabInactive();
          }
          tabById.dispose();
        }
        this._window
          .findChildByName(tabConfig.tabButtonName)
          .removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabSelected);
      }
      this._tabs = null;
      this._activeTabId = null;
      this._isViewing = false;
      this._window?.dispose();
      this._window = null;
      this._tabConfigs = null;
      this._windowManager = null;
      this._controller = null;
      this._previewerDisposed = true;
    }
  }
  initializeTabs() {
    this._tabs = new Map();
    let firstEnabledTabConfig = null;
    for (let tabConfig of this.tabConfigs) {
      if (tabConfig.isCreateImmediately) {
        this.getOrCreateTab(tabConfig.id);
      }
      if (firstEnabledTabConfig == null && tabConfig.isEnabled) {
        firstEnabledTabConfig = tabConfig;
      }
      this._window
        .findChildByName(tabConfig.tabButtonName)
        .addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabSelected);
      this._window.findChildByName(tabConfig.containerName).visible = false;
    }
    if (firstEnabledTabConfig != null) {
      this.selectTab(firstEnabledTabConfig.id);
    }
    this.alignTabs();
  }
  alignTabs() {
    let enabledTabCount = 0;
    for (let i = 0; i < this.tabContext.numTabItems; i += 1) {
      let tabItem = this.tabContext.getTabItemAt(i);
      if (this.getTabConfigByTabName(tabItem.name).isEnabled) {
        enabledTabCount += 1;
      } else {
        tabItem.visible = false;
        tabItem.width = 0;
      }
    }
    for (let i = 0; i < this.tabContext.numTabItems; i += 1) {
      let tabItem = this.tabContext.getTabItemAt(i);
      if (tabItem.visible) {
        tabItem.width = tabItem.parent.width / enabledTabCount;
      }
    }
  }
  onWindowClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  onTabSelected = __name((event) => {
    let target = event.target;
    let tabId = null;
    for (let tabConfig of this.tabConfigs)
      if (tabConfig.tabButtonName === target.name) {
        tabId = tabConfig.id;
        break;
      }
    if (tabId != null) {
      this.setActiveTab(tabId);
    }
  }, "onTabSelected");
  setActiveTab(activeTabId) {
    let tabConfigById = this.getTabConfigById(activeTabId);
    if (tabConfigById.id === this._activeTabId) return;
    if (this._activeTabId != null) {
      let tabById = this.getTabById(this._activeTabId);
      let tabConfigById = this.getTabConfigById(this._activeTabId);
      if (this._isViewing) {
        tabById.stopViewing();
      }
      tabById.setTabInactive();
      if (!tabConfigById.isReusable) {
        tabById.dispose();
        this._tabs.delete(this._activeTabId);
      }
      this._window.findChildByName(tabConfigById.containerName).visible = false;
    }
    this._activeTabId = activeTabId;
    let orCreateTab = this.getOrCreateTab(activeTabId);
    this._window.findChildByName(tabConfigById.containerName).visible = true;
    orCreateTab.setTabActive();
    if (this._isViewing) {
      orCreateTab.startViewing();
    }
    this.headerTitle.text = this._controller.localizationManager.getLocalization(
      tabConfigById.titleLocalizationKey,
      tabConfigById.id,
    );
  }
  get tabConfigs() {
    return this._tabConfigs.menuTabs;
  }
  getTabConfigById(tabId) {
    for (let tabConfig of this.tabConfigs) if (tabConfig.id === tabId) return tabConfig;
    return null;
  }
  getTabConfigByTabName(tabName) {
    for (let tabConfig of this.tabConfigs) if (tabConfig.tabButtonName === tabName) return tabConfig;
    return null;
  }
  getTabById(tabId) {
    return this._tabs.get(tabId);
  }
  getOrCreateTab(tabId) {
    let tabConfigById = this.getTabConfigById(tabId);
    let tab = this._tabs.get(tabId) ?? null;
    if (tab == null) {
      tab = tabConfigById.createTab(this._controller, this._window.findChildByName(tabConfigById.containerName));
      this._tabs.set(tabId, tab);
    }
    return tab;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get tabContext() {
    return this._window.findChildByName("tab_context");
  }
  get headerTitle() {
    return this._window.findChildByName("header_title");
  }
};
