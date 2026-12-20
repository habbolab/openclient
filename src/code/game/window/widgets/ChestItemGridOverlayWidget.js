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
    let childByName = this._widgetRoot?.findChildByName("chest_plaque_number_bitmap");
    if (childByName != null && this._windowManager != null) {
      childByName.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._contentsCount,
        childByName.width,
        childByName.height,
      );
    }
  }
  get contentsCount() {
    return this._contentsCount;
  }
  set color(color) {
    this._color = color;
    let childByName = this._widgetRoot?.findChildByName("chest_plaque_bitmap");
    if (childByName != null) {
      childByName.assetUri = `chest_overlay_${color}_plaque`;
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
