var ChestItemGridOverlayWidget = class {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    let content = this._windowManager?.assets.getAssetByName("chest_overlay_griditem_xml")?.content;
    this._widgetRoot =
      content != null && this._windowManager != null ? this._windowManager.buildFromXML(content) : null;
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
  set properties(properties) {}
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  set contentsCount(contentsCount) {
    this._contentsCount = contentsCount;
    let chestPlaqueNumberBitmap = this._widgetRoot?.findChildByName("chest_plaque_number_bitmap");
    if (chestPlaqueNumberBitmap != null && this._windowManager != null) {
      chestPlaqueNumberBitmap.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._contentsCount,
        chestPlaqueNumberBitmap.width,
        chestPlaqueNumberBitmap.height,
      );
    }
  }
  get contentsCount() {
    return this._contentsCount;
  }
  set color(color) {
    this._color = color;
    let chestPlaqueBitmap = this._widgetRoot?.findChildByName("chest_plaque_bitmap");
    if (chestPlaqueBitmap != null) {
      chestPlaqueBitmap.assetUri = `chest_overlay_${color}_plaque`;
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
