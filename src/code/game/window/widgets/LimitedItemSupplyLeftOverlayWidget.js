var LimitedItemSupplyLeftOverlayWidget = class {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    let content = this._windowManager?.assets.getAssetByName("unique_item_overlay_supply_xml")?.content;
    this._widgetRoot =
      content != null && this._windowManager != null ? this._windowManager.buildFromXML(content) : null;
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot ?? null;
    }
  }
  static {
    __name(this, "LimitedItemSupplyLeftOverlayWidget");
  }
  static TYPE = "limited_item_overlay_supply";
  _widgetRoot = null;
  _supplyLeft = 0;
  _seriesSize = 0;
  _animated = false;
  set supplyLeft(supplyLeft) {
    this._supplyLeft = supplyLeft;
    let itemsLeftCount = this._widgetRoot?.findChildByName("items_left_count");
    if (itemsLeftCount != null) {
      itemsLeftCount.text = String(supplyLeft);
    }
    let itemSoldOutBitmap = this._widgetRoot?.findChildByName("unique_item_sold_out_bitmap");
    if (itemSoldOutBitmap != null) {
      itemSoldOutBitmap.visible = false;
    }
  }
  get supplyLeft() {
    return this._supplyLeft;
  }
  set serialNumber(serialNumber) {}
  set seriesSize(seriesSize) {
    this._seriesSize = seriesSize;
    let itemsTotalCount = this._widgetRoot?.findChildByName("items_total_count");
    if (itemsTotalCount != null) {
      itemsTotalCount.text = String(seriesSize);
    }
  }
  get serialNumber() {
    return 0;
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
