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
    for (let e of this._tabs?.values() ?? []) e.permissionsUpdated();
  }
  selectTab(e) {
    let tabConfigById = this.getTabConfigById(e);
    if (!(tabConfigById == null || !tabConfigById.isEnabled)) {
      this.tabContext.selector?.setSelected(this._window.findChildByName(tabConfigById.tabButtonName));
    }
  }
  dispose() {
    if (!this._previewerDisposed) {
      this.hide();
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
      for (let e of this.tabConfigs) {
        let tabById = this.getTabById(e.id);
        if (tabById != null) {
          if (e.id === this._activeTabId) {
            if (this._isViewing) {
              tabById.stopViewing();
            }
            tabById.setTabInactive();
          }
          tabById.dispose();
        }
        this._window
          .findChildByName(e.tabButtonName)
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
    let e = null;
    for (let t of this.tabConfigs) {
      if (t.isCreateImmediately) {
        this.getOrCreateTab(t.id);
      }
      if (e == null && t.isEnabled) {
        e = t;
      }
      this._window
        .findChildByName(t.tabButtonName)
        .addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabSelected);
      this._window.findChildByName(t.containerName).visible = false;
    }
    if (e != null) {
      this.selectTab(e.id);
    }
    this.alignTabs();
  }
  alignTabs() {
    let e = 0;
    for (let i = 0; i < this.tabContext.numTabItems; i += 1) {
      let r = this.tabContext.getTabItemAt(i);
      if (this.getTabConfigByTabName(r.name).isEnabled) {
        e += 1;
      } else {
        r.visible = false;
        r.width = 0;
      }
    }
    for (let i = 0; i < this.tabContext.numTabItems; i += 1) {
      let r = this.tabContext.getTabItemAt(i);
      if (r.visible) {
        r.width = r.parent.width / e;
      }
    }
  }
  onWindowClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  onTabSelected = __name((e) => {
    let target = e.target;
    let r = null;
    for (let a of this.tabConfigs)
      if (a.tabButtonName === target.name) {
        r = a.id;
        break;
      }
    if (r != null) {
      this.setActiveTab(r);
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
  getTabConfigById(e) {
    for (let t of this.tabConfigs) if (t.id === e) return t;
    return null;
  }
  getTabConfigByTabName(e) {
    for (let t of this.tabConfigs) if (t.tabButtonName === e) return t;
    return null;
  }
  getTabById(e) {
    return this._tabs.get(e);
  }
  getOrCreateTab(e) {
    let tabConfigById = this.getTabConfigById(e);
    let r = this._tabs.get(e) ?? null;
    if (r == null) {
      r = tabConfigById.createTab(this._controller, this._window.findChildByName(tabConfigById.containerName));
      this._tabs.set(e, r);
    }
    return r;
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
