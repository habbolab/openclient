var WiredMenuDefaultTab = class {
  constructor(controller, container) {
    this._controller = controller;
    this._container = container;
    let tab = this;
    if (typeof tab.update == "function") {
      this._controller?.context.registerUpdateReceiver(tab, 1);
    }
  }
  static {
    __name(this, "WiredMenuDefaultTab");
  }
  _previewerDisposed = false;
  _messageEvents = [];
  _isActive = false;
  _isViewing = false;
  _isLoading = false;
  get disposed() {
    return this._previewerDisposed;
  }
  get controller() {
    return this._controller;
  }
  get container() {
    return this._container;
  }
  get isActive() {
    return this._isActive;
  }
  get isViewing() {
    return this._isViewing;
  }
  get isLoading() {
    return this._isLoading;
  }
  get localization() {
    return this._controller.localizationManager;
  }
  loc(key) {
    return this.localization.getLocalization(key, "");
  }
  setTabActive() {
    this._isActive = true;
  }
  setTabInactive() {
    this._isActive = false;
  }
  startViewing() {
    this._isViewing = true;
  }
  stopViewing() {
    this._isViewing = false;
    if (this._isLoading && this._controller?.view.loadingContainer) {
      this._controller.view.loadingContainer.visible = false;
    }
  }
  permissionsUpdated() {}
  dispose() {
    if (this._previewerDisposed) return;
    this.removeMessageEvents();
    let tab = this;
    if (typeof tab.update == "function") {
      this._controller?.context.removeUpdateReceiver(tab);
    }
    this._container = null;
    this._controller = null;
    this._isActive = false;
    this._isViewing = false;
    this._isLoading = false;
    this._previewerDisposed = true;
  }
  updateLoadingState() {
    let dataReady = this.isDataReady();
    if (this._isLoading && dataReady) {
      this.initializeInterface();
    }
    this._isLoading = !dataReady;
    let loadingContainer = this._controller.view.loadingContainer;
    if (this._isViewing && loadingContainer.visible !== this._isLoading) {
      loadingContainer.visible = this._isLoading;
      this._controller.view.window.caption = this._controller.localizationManager.getLocalization(
        this._isLoading ? "wiredmenu.title.loading" : "wiredmenu.title",
      );
    }
  }
  isDataReady() {
    return true;
  }
  initializeInterface() {}
  addMessageEvent(messageEvent) {
    this._messageEvents.push(messageEvent);
    this._controller.addMessageEvent(messageEvent);
  }
  removeMessageEvents() {
    if (this._messageEvents != null) {
      for (let messageEvent of this._messageEvents) {
        this._controller?.removeMessageEvent(messageEvent);
        messageEvent.dispose();
      }
      this._messageEvents = null;
    }
  }
};
