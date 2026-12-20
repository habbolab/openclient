var HoverBitmapWidget = class HoverBitmapWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    let content = this._windowManager?.assets.getAssetByName("hover_bitmap_xml")?.content;
    this._bitmap_ = content != null && this._windowManager != null ? this._windowManager.buildFromXML(content) : null;
    this._bitmap_?.addEventListener(WindowMouseEvent.OVER, this.onWindowMouseOver);
    this._bitmap_?.addEventListener(WindowMouseEvent.OUT, this.onWindowMouseOut);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._bitmap_;
    }
    if (this._bitmap_ != null && this._widgetWindow != null) {
      this._bitmap_.width = this._widgetWindow.width;
      this._bitmap_.height = this._widgetWindow.height;
      this._bitmap_.invalidate();
    }
  }
  static {
    __name(this, "HoverBitmapWidget");
  }
  static TYPE = "hover_bitmap";
  static HOVER_ASSET_KEY = `${HoverBitmapWidget.TYPE}:hover_asset`;
  static NORMAL_ASSET_KEY = `${HoverBitmapWidget.TYPE}:normal_asset`;
  static HOVER_ASSET_DEFAULT = new PropertyStruct(HoverBitmapWidget.HOVER_ASSET_KEY, null, PropertyStruct.STRING);
  static NORMAL_ASSET_DEFAULT = new PropertyStruct(HoverBitmapWidget.NORMAL_ASSET_KEY, null, PropertyStruct.STRING);
  _disposed = false;
  _bitmap_;
  _normalAsset = "";
  _hoverAsset = "";
  _isHovering = false;
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get properties() {
    let properties = [];
    if (this._disposed) return properties;
    properties.push(HoverBitmapWidget.NORMAL_ASSET_DEFAULT.withValue(this._normalAsset));
    properties.push(HoverBitmapWidget.HOVER_ASSET_DEFAULT.withValue(this._hoverAsset));
    if (this._bitmap_ != null)
      for (let property of this._bitmap_.properties)
        if (property.key !== PropertyKeys.ASSET_URI) {
          properties.push(property);
        }
    return properties;
  }
  set properties(properties) {
    if (!this._disposed) {
      for (let property of properties)
        switch (property.key) {
          case HoverBitmapWidget.NORMAL_ASSET_KEY:
            this.normalAsset = String(property.value ?? "");
            break;
          case HoverBitmapWidget.HOVER_ASSET_KEY:
            this.hoverAsset = String(property.value ?? "");
            break;
        }
      if (this._bitmap_ != null) {
        this._bitmap_.properties = properties;
        this._bitmap_.invalidate();
      }
    }
  }
  get normalAsset() {
    return this._normalAsset;
  }
  set normalAsset(normalAsset) {
    this._normalAsset = normalAsset;
    if (!this._isHovering && this._bitmap_ != null) {
      this._bitmap_.assetUri = this._normalAsset;
    }
  }
  get hoverAsset() {
    return this._hoverAsset;
  }
  set hoverAsset(hoverAsset) {
    this._hoverAsset = hoverAsset;
    if (this._isHovering && this._bitmap_ != null) {
      this._bitmap_.assetUri = this._hoverAsset;
    }
  }
  get bitmapWrapper() {
    return this._bitmap_;
  }
  dispose() {
    if (!this._disposed) {
      this._bitmap_?.removeEventListener(WindowMouseEvent.OVER, this.onWindowMouseOver);
      this._bitmap_?.removeEventListener(WindowMouseEvent.OUT, this.onWindowMouseOut);
      this._bitmap_?.dispose();
      this._bitmap_ = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  onWindowMouseOver = __name((event) => {
    this._isHovering = true;
    if (this._bitmap_ != null) {
      this._bitmap_.assetUri = this._hoverAsset;
    }
  }, "onWindowMouseOver");
  onWindowMouseOut = __name((event) => {
    this._isHovering = false;
    if (this._bitmap_ != null) {
      this._bitmap_.assetUri = this._normalAsset;
    }
  }, "onWindowMouseOut");
};
