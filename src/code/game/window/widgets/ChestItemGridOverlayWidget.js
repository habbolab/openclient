var ChestItemGridOverlayWidget = class {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
    let r = this._windowManager?.assets.getAssetByName("chest_overlay_griditem_xml")?.content;
    this._widgetRoot = r != null && this._windowManager != null ? this._windowManager.buildFromXML(r) : null;
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot ?? null;
    }
  }
  static {
    __name(this, "ChestItemGridOverlayWidget");
  }
  static TYPE = "chest_overlay_grid";
  static COLOR_SILVER = "silver";
  static COLOR_GOLD = "gold";
  static COLOR_BROWN = "brown";
  _disposed = false;
  _widgetRoot = null;
  _contentsCount = 0;
  _color = "";
  get disposed() {
    return this._disposed;
  }
  get properties() {
    return [];
  }
  set properties(e) {}
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  set contentsCount(e) {
    this._contentsCount = e;
    let t = this._widgetRoot?.findChildByName("chest_plaque_number_bitmap");
    if (t != null && this._windowManager != null) {
      t.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._contentsCount,
        t.width,
        t.height,
      );
    }
  }
  get contentsCount() {
    return this._contentsCount;
  }
  set color(e) {
    this._color = e;
    let t = this._widgetRoot?.findChildByName("chest_plaque_bitmap");
    if (t != null) {
      t.assetUri = `chest_overlay_${e}_plaque`;
    }
  }
  get color() {
    return this._color;
  }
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
};
