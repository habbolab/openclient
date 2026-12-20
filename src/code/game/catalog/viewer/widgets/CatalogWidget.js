var CatalogWidget = class {
  constructor(window) {
    this._window = window;
    this._isEmbedded = this._window?.tags.indexOf("EMBEDDED") !== -1;
  }
  static {
    __name(this, "CatalogWidget");
  }
  _events = null;
  _page = null;
  _previewerDisposed = false;
  _isEmbedded = false;
  set page(page) {
    this._page = page;
  }
  get page() {
    return this._page;
  }
  set events(events) {
    this._events = events;
  }
  get events() {
    return this._events;
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    this._events = null;
    this._page = null;
    this._window = null;
    this._previewerDisposed = true;
  }
  init() {
    return true;
  }
  closed() {}
  getAssetXML(assetName) {
    let assetByName = this.page?.viewer.catalog?.assets.getAssetByName(assetName) ?? null;
    if (!(assetByName instanceof XmlAsset)) return null;
    let content = assetByName.content;
    return content instanceof xmlFactory ? content : null;
  }
  attachWidgetView(assetName) {
    if (this._isEmbedded || this._window == null) return;
    let assetXML = this.getAssetXML(assetName);
    if (assetXML == null || this.page == null) return;
    let view = this.page.viewer.catalog.windowManager.buildFromXML(assetXML);
    if (view != null) {
      this._window.removeChildAt(0);
      this._window.addChild(view);
    }
  }
  getAssetBitmapData(assetName) {
    let assetByName = this.page?.viewer.catalog?.assets.getAssetByName(assetName) ?? null;
    if (!(assetByName instanceof BitmapDataAsset)) return null;
    let content = assetByName.content;
    return content instanceof BitmapData ? content : null;
  }
};
