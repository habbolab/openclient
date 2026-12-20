var WiredMenuDefaultTab = class {
  constructor(controller, container) {
    this._controller = controller;
    this._container = container;
    let r = this;
    if (typeof r.update == "function") {
      this._controller?.context.registerUpdateReceiver(r, 1);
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
  loc(e) {
    return this.localization.getLocalization(e, "");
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
    let e = this;
    if (typeof e.update == "function") {
      this._controller?.context.removeUpdateReceiver(e);
    }
    this._container = null;
    this._controller = null;
    this._isActive = false;
    this._isViewing = false;
    this._isLoading = false;
    this._previewerDisposed = true;
  }
  updateLoadingState() {
    let e = this.isDataReady();
    if (this._isLoading && e) {
      this.initializeInterface();
    }
    this._isLoading = !e;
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
      for (let e of this._messageEvents) {
        this._controller?.removeMessageEvent(e);
        e.dispose();
      }
      this._messageEvents = null;
    }
  }
};
