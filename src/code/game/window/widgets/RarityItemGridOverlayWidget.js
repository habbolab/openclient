var RarityItemGridOverlayWidget = class {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    let content = this._windowManager?.assets.getAssetByName("rarity_item_overlay_griditem_xml")?.content;
    this._widgetRoot =
      content != null && this._windowManager != null ? this._windowManager.buildFromXML(content) : null;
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
  set rarityLevel(rarityLevel) {
    this._rarityLevel = rarityLevel;
    let overlayPlaqueNumberBitmap = this._widgetRoot?.findChildByName("rarity_item_overlay_plaque_number_bitmap");
    if (overlayPlaqueNumberBitmap != null && this._windowManager != null) {
      overlayPlaqueNumberBitmap.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._rarityLevel,
        overlayPlaqueNumberBitmap.width,
        overlayPlaqueNumberBitmap.height,
      );
    }
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  get properties() {
    return [];
  }
  set properties(properties) {}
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
