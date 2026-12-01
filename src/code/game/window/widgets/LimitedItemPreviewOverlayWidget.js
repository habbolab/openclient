var LimitedItemPreviewOverlayWidget = class {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
    let r = this._windowManager?.assets.getAssetByName("unique_item_overlay_preview_xml")?.content;
    this._widgetRoot = r != null && this._windowManager != null ? this._windowManager.buildFromXML(r) : null;
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot ?? null;
    }
  }
  static {
    __name(this, "LimitedItemPreviewOverlayWidget");
  }
  static TYPE = "limited_item_overlay_preview";
  _widgetRoot = null;
  _serialNumber = 0;
  _seriesSize = 0;
  _animated = false;
  set serialNumber(e) {
    this._serialNumber = e;
    let t = this._widgetRoot?.findChildByName("unique_item_serial_number_bitmap");
    if (t != null && this._windowManager != null) {
      t.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._serialNumber,
        t.width,
        t.height,
      );
    }
  }
  set seriesSize(e) {
    this._seriesSize = e;
    let t = this._widgetRoot?.findChildByName("unique_item_edition_size_bitmap");
    if (t != null && this._windowManager != null) {
      t.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._seriesSize,
        t.width,
        t.height,
      );
    }
  }
  get serialNumber() {
    return this._serialNumber;
  }
  get seriesSize() {
    return this._seriesSize;
  }
  get animated() {
    return this._animated;
  }
  set animated(e) {
    this._animated = e;
  }
  get properties() {
    return [];
  }
  set properties(e) {}
  dispose() {
    this._widgetRoot?.dispose();
    this._widgetRoot = null;
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = null;
      this._widgetWindow = null;
    }
    this._windowManager = null;
  }
  get disposed() {
    return this._widgetRoot == null;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
};
