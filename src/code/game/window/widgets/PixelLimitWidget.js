var PixelLimitWidget = class PixelLimitWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("pixel_limit_xml")?.content,
    );
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
    if (this._widgetRoot != null && this._widgetWindow != null) {
      this._widgetRoot.width = this._widgetWindow.width;
      this._widgetRoot.height = this._widgetWindow.height;
    }
  }
  static {
    __name(this, "PixelLimitWidget");
  }
  static TYPE = "pixel_limit";
  static LIMIT_KEY = `${PixelLimitWidget.TYPE}:limit`;
  static LIMIT_DEFAULT = new PropertyStruct(PixelLimitWidget.LIMIT_KEY, 0, PropertyStruct.STRING, false, null);
  _disposed = false;
  _refreshing = false;
  _widgetRoot = null;
  _limit = Number(PixelLimitWidget.LIMIT_DEFAULT.value);
  get limit() {
    return this._limit;
  }
  set limit(e) {
    this._limit = Math.max(0, Math.min(100, Math.trunc(e)));
    this.refresh();
  }
  dispose() {
    if (!this._disposed) {
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get properties() {
    if (this._disposed || this._widgetRoot == null) return [];
    let e = [PixelLimitWidget.LIMIT_DEFAULT.withValue(this._limit)];
    for (let t of this._widgetRoot.properties)
      if (t.key !== PropertyKeys.ASSET_URI) {
        e.push(t.withNameSpace(PixelLimitWidget.TYPE));
      }
    return e;
  }
  set properties(e) {
    this._refreshing = true;
    let t = [];
    for (let r of e) {
      if (r.key === PixelLimitWidget.LIMIT_KEY) {
        this.limit = Number(r.value);
      }
      if (r.key !== `${PixelLimitWidget.TYPE}:${PropertyKeys.ASSET_URI}`) {
        t.push(r.withoutNameSpace());
      }
    }
    if (this._widgetRoot != null) {
      this._widgetRoot.properties = t;
    }
    this._refreshing = false;
    this.refresh();
  }
  get bitmapData() {
    return this._widgetRoot?.bitmapData ?? null;
  }
  set bitmapData(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.bitmapData = e;
    }
  }
  get pivotPoint() {
    return this._widgetRoot?.pivotPoint ?? PivotPoint.CENTER;
  }
  set pivotPoint(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.pivotPoint = e;
      this._widgetRoot.invalidate();
    }
  }
  get stretchedX() {
    return this._widgetRoot?.stretchedX ?? false;
  }
  set stretchedX(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.stretchedX = e;
      this._widgetRoot.invalidate();
    }
  }
  get stretchedY() {
    return this._widgetRoot?.stretchedY ?? false;
  }
  set stretchedY(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.stretchedY = e;
      this._widgetRoot.invalidate();
    }
  }
  get zoomX() {
    return this._widgetRoot?.zoomX ?? 1;
  }
  set zoomX(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.zoomX = e;
      this._widgetRoot.invalidate();
    }
  }
  get zoomY() {
    return this._widgetRoot?.zoomY ?? 1;
  }
  set zoomY(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.zoomY = e;
      this._widgetRoot.invalidate();
    }
  }
  get greyscale() {
    return this._widgetRoot?.greyscale ?? false;
  }
  set greyscale(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.greyscale = e;
      this._widgetRoot.invalidate();
    }
  }
  get etchingColor() {
    return this._widgetRoot?.etchingColor ?? 0;
  }
  set etchingColor(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.etchingColor = e;
      this._widgetRoot.invalidate();
    }
  }
  get fitSizeToContents() {
    return this._widgetRoot?.fitSizeToContents ?? false;
  }
  set fitSizeToContents(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.fitSizeToContents = e;
      this._widgetRoot.invalidate();
    }
  }
  get etchingPoint() {
    return new FlashPoint(0, 1);
  }
  get wrapX() {
    return false;
  }
  set wrapX(e) {}
  get wrapY() {
    return false;
  }
  set wrapY(e) {}
  get flipX() {
    return this._widgetRoot?.flipX ?? false;
  }
  set flipX(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.flipX = e;
      this._widgetRoot.invalidate();
    }
  }
  get flipY() {
    return this._widgetRoot?.flipY ?? false;
  }
  set flipY(e) {
    if (this._widgetRoot != null) {
      this._widgetRoot.flipY = e;
      this._widgetRoot.invalidate();
    }
  }
  get rotation() {
    return 0;
  }
  set rotation(e) {}
  refresh() {
    if (!(this._refreshing || this._widgetRoot == null)) {
      this._widgetRoot.assetUri = this.assetUri;
      this._widgetRoot.invalidate();
    }
  }
  get assetUri() {
    return `\${image.library.url}reception/challenge_meter_${Math.max(Math.trunc(this._limit / 20) * 20, 20)}.png`;
  }
};
