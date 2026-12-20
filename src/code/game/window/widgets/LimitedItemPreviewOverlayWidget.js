var LimitedItemPreviewOverlayWidget = class {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    let content = this._windowManager?.assets.getAssetByName("unique_item_overlay_preview_xml")?.content;
    this._widgetRoot =
      content != null && this._windowManager != null ? this._windowManager.buildFromXML(content) : null;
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
  set serialNumber(serialNumber) {
    this._serialNumber = serialNumber;
    let itemSerialNumberBitmap = this._widgetRoot?.findChildByName("unique_item_serial_number_bitmap");
    if (itemSerialNumberBitmap != null && this._windowManager != null) {
      itemSerialNumberBitmap.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._serialNumber,
        itemSerialNumberBitmap.width,
        itemSerialNumberBitmap.height,
      );
    }
  }
  set seriesSize(seriesSize) {
    this._seriesSize = seriesSize;
    let itemEditionSizeBitmap = this._widgetRoot?.findChildByName("unique_item_edition_size_bitmap");
    if (itemEditionSizeBitmap != null && this._windowManager != null) {
      itemEditionSizeBitmap.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._seriesSize,
        itemEditionSizeBitmap.width,
        itemEditionSizeBitmap.height,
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
  set animated(animated) {
    this._animated = animated;
  }
  get properties() {
    return [];
  }
  set properties(properties) {}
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
