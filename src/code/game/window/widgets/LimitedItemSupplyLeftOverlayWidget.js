var LimitedItemSupplyLeftOverlayWidget = class {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
    let r = this._windowManager?.assets.getAssetByName("unique_item_overlay_supply_xml")?.content;
    this._widgetRoot = r != null && this._windowManager != null ? this._windowManager.buildFromXML(r) : null;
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
  set supplyLeft(e) {
    this._supplyLeft = e;
    let t = this._widgetRoot?.findChildByName("items_left_count");
    if (t != null) {
      t.text = String(e);
    }
    let r = this._widgetRoot?.findChildByName("unique_item_sold_out_bitmap");
    if (r != null) {
      r.visible = false;
    }
  }
  get supplyLeft() {
    return this._supplyLeft;
  }
  set serialNumber(e) {}
  set seriesSize(e) {
    this._seriesSize = e;
    let t = this._widgetRoot?.findChildByName("items_total_count");
    if (t != null) {
      t.text = String(e);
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
