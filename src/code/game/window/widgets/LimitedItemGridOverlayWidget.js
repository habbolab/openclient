var LimitedItemGridOverlayWidget = class {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
    this._plaqueBitmap =
      this._windowManager?.assets.getAssetByName("unique_item_label_plaque_metal")?.content?.clone() ?? null;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("unique_item_overlay_griditem_xml")?.content,
    );
    this._plaqueBackground = this._widgetRoot?.findChildByName("unique_item_overlay_plaque_background_bitmap");
    if (this._plaqueBackground != null) {
      this._plaqueBackground.bitmap = this._plaqueBitmap;
    }
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
  }
  static {
    __name(this, "LimitedItemGridOverlayWidget");
  }
  static TYPE = "limited_item_overlay_grid";
  SHINE_INTERVAL_MS = 1e4;
  SHINE_LENGTH_MS = 250;
  _disposed = false;
  _widgetRoot = null;
  _plaqueBitmap = null;
  _plaqueBackground = null;
  _serialNumber = 0;
  _timerValue = getTimer();
  _lastShineTime = this._timerValue;
  _animated = false;
  dispose() {
    if (!this._disposed) {
      if (this._animated) {
        this._windowManager?.removeUpdateReceiver(this);
      }
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      this._plaqueBitmap = null;
      this._plaqueBackground = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  set serialNumber(e) {
    this._serialNumber = Math.trunc(e);
    let t = this._widgetRoot?.findChildByName("unique_item_overlay_plaque_number_bitmap");
    if (t != null && this._windowManager != null) {
      t.bitmap = LimitedItemOverlayNumberBitmapGenerator.createBitmap(
        this._windowManager.assets,
        this._serialNumber,
        t.width,
        t.height,
      );
    }
  }
  get serialNumber() {
    return this._serialNumber;
  }
  set seriesSize(e) {}
  get seriesSize() {
    return 0;
  }
  get properties() {
    return [];
  }
  set properties(e) {}
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get animated() {
    return this._animated;
  }
  set animated(e) {
    this._animated = e;
    if (this._animated) {
      this._windowManager?.registerUpdateReceiver(this, 5);
    } else {
      this._windowManager?.removeUpdateReceiver(this);
    }
  }
  update(e) {
    if (
      !(this._disposed || this._plaqueBackground == null || this._plaqueBitmap == null) &&
      ((this._timerValue += e), this._timerValue - this._lastShineTime > this.SHINE_INTERVAL_MS)
    ) {
      let t = new BitmapData(this._plaqueBackground.width, this._plaqueBackground.height, false);
      let r = (this._timerValue - this._lastShineTime - this.SHINE_INTERVAL_MS) / this.SHINE_LENGTH_MS;
      if (r < 1) {
        let a = Math.trunc((this._plaqueBitmap.height - this._plaqueBackground.height) * r);
        t.copyPixels(
          this._plaqueBitmap,
          new FlashRectangle(0, a, this._plaqueBackground.width, this._plaqueBackground.height),
          new FlashPoint(0, 0),
        );
        this._plaqueBackground.bitmap = t;
      } else {
        this._plaqueBackground.bitmap = this._plaqueBitmap;
        this._lastShineTime = this._timerValue;
      }
    }
  }
};
