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
  set limit(limit) {
    this._limit = Math.max(0, Math.min(100, Math.trunc(limit)));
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
    let properties = [PixelLimitWidget.LIMIT_DEFAULT.withValue(this._limit)];
    for (let property of this._widgetRoot.properties)
      if (property.key !== PropertyKeys.ASSET_URI) {
        properties.push(property.withNameSpace(PixelLimitWidget.TYPE));
      }
    return properties;
  }
  set properties(properties) {
    this._refreshing = true;
    let widgetProperties = [];
    for (let property of properties) {
      if (property.key === PixelLimitWidget.LIMIT_KEY) {
        this.limit = Number(property.value);
      }
      if (property.key !== `${PixelLimitWidget.TYPE}:${PropertyKeys.ASSET_URI}`) {
        widgetProperties.push(property.withoutNameSpace());
      }
    }
    if (this._widgetRoot != null) {
      this._widgetRoot.properties = widgetProperties;
    }
    this._refreshing = false;
    this.refresh();
  }
  get bitmapData() {
    return this._widgetRoot?.bitmapData ?? null;
  }
  set bitmapData(bitmapData) {
    if (this._widgetRoot != null) {
      this._widgetRoot.bitmapData = bitmapData;
    }
  }
  get pivotPoint() {
    return this._widgetRoot?.pivotPoint ?? PivotPoint.CENTER;
  }
  set pivotPoint(pivotPoint) {
    if (this._widgetRoot != null) {
      this._widgetRoot.pivotPoint = pivotPoint;
      this._widgetRoot.invalidate();
    }
  }
  get stretchedX() {
    return this._widgetRoot?.stretchedX ?? false;
  }
  set stretchedX(stretchedX) {
    if (this._widgetRoot != null) {
      this._widgetRoot.stretchedX = stretchedX;
      this._widgetRoot.invalidate();
    }
  }
  get stretchedY() {
    return this._widgetRoot?.stretchedY ?? false;
  }
  set stretchedY(stretchedY) {
    if (this._widgetRoot != null) {
      this._widgetRoot.stretchedY = stretchedY;
      this._widgetRoot.invalidate();
    }
  }
  get zoomX() {
    return this._widgetRoot?.zoomX ?? 1;
  }
  set zoomX(zoomX) {
    if (this._widgetRoot != null) {
      this._widgetRoot.zoomX = zoomX;
      this._widgetRoot.invalidate();
    }
  }
  get zoomY() {
    return this._widgetRoot?.zoomY ?? 1;
  }
  set zoomY(zoomY) {
    if (this._widgetRoot != null) {
      this._widgetRoot.zoomY = zoomY;
      this._widgetRoot.invalidate();
    }
  }
  get greyscale() {
    return this._widgetRoot?.greyscale ?? false;
  }
  set greyscale(greyscale) {
    if (this._widgetRoot != null) {
      this._widgetRoot.greyscale = greyscale;
      this._widgetRoot.invalidate();
    }
  }
  get etchingColor() {
    return this._widgetRoot?.etchingColor ?? 0;
  }
  set etchingColor(etchingColor) {
    if (this._widgetRoot != null) {
      this._widgetRoot.etchingColor = etchingColor;
      this._widgetRoot.invalidate();
    }
  }
  get fitSizeToContents() {
    return this._widgetRoot?.fitSizeToContents ?? false;
  }
  set fitSizeToContents(fitSizeToContents) {
    if (this._widgetRoot != null) {
      this._widgetRoot.fitSizeToContents = fitSizeToContents;
      this._widgetRoot.invalidate();
    }
  }
  get etchingPoint() {
    return new FlashPoint(0, 1);
  }
  get wrapX() {
    return false;
  }
  set wrapX(wrapX) {}
  get wrapY() {
    return false;
  }
  set wrapY(wrapY) {}
  get flipX() {
    return this._widgetRoot?.flipX ?? false;
  }
  set flipX(flipX) {
    if (this._widgetRoot != null) {
      this._widgetRoot.flipX = flipX;
      this._widgetRoot.invalidate();
    }
  }
  get flipY() {
    return this._widgetRoot?.flipY ?? false;
  }
  set flipY(flipY) {
    if (this._widgetRoot != null) {
      this._widgetRoot.flipY = flipY;
      this._widgetRoot.invalidate();
    }
  }
  get rotation() {
    return 0;
  }
  set rotation(rotation) {}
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
