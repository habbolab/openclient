var RarityItemGridOverlayWidget = class {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
    let r = this._windowManager?.assets.getAssetByName("rarity_item_overlay_griditem_xml")?.content;
    this._widgetRoot = r != null && this._windowManager != null ? this._windowManager.buildFromXML(r) : null;
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot ?? null;
    }
  }
  static {
    __name(this, "RarityItemGridOverlayWidget");
  }
  static TYPE = "rarity_item_overlay_grid";
  _disposed = false;
  _widgetRoot = null;
  _rarityLevel = 0;
  get disposed() {
    return this._disposed;
  }
  set rarityLevel(e) {
    this._rarityLevel = e;
    let t = this._widgetRoot?.findChildByName("rarity_item_overlay_plaque_number_bitmap");
    if (t != null && this._windowManager != null) {
      t.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._rarityLevel,
        t.width,
        t.height,
      );
    }
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  get properties() {
    return [];
  }
  set properties(e) {}
  dispose() {
    if (!this._disposed) {
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
};
