var CatalogWidget = class {
  constructor(e) {
    this._window = e;
    this._isEmbedded = this._window?.tags.indexOf("EMBEDDED") !== -1;
  }
  static {
    __name(this, "CatalogWidget");
  }
  _events = null;
  _page = null;
  _previewerDisposed = false;
  _isEmbedded = false;
  set page(e) {
    this._page = e;
  }
  get page() {
    return this._page;
  }
  set events(e) {
    this._events = e;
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
  getAssetXML(e) {
    let r = this.page?.viewer.catalog?.assets.getAssetByName(e) ?? null;
    if (!(r instanceof XmlAsset)) return null;
    let a = r.content;
    return a instanceof xmlFactory ? a : null;
  }
  attachWidgetView(e) {
    if (this._isEmbedded || this._window == null) return;
    let t = this.getAssetXML(e);
    if (t == null || this.page == null) return;
    let a = this.page.viewer.catalog.windowManager.buildFromXML(t);
    if (a != null) {
      this._window.removeChildAt(0);
      this._window.addChild(a);
    }
  }
  getAssetBitmapData(e) {
    let r = this.page?.viewer.catalog?.assets.getAssetByName(e) ?? null;
    if (!(r instanceof BitmapDataAsset)) return null;
    let a = r.content;
    return a instanceof BitmapData ? a : null;
  }
};
