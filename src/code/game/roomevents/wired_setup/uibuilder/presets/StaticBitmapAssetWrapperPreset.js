var StaticBitmapAssetWrapperPreset = class extends WiredUIPreset {
  static {
    __name(this, "StaticBitmapAssetWrapperPreset");
  }
  _container;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(assetUri) {
    this._container = this._presetManager.createLayout("static_bitmap_view");
    this._container.assetUri = assetUri;
  }
  get window() {
    return this._container;
  }
  get assetUri() {
    return this._container.assetUri;
  }
  set assetUri(assetUri) {
    this._container.assetUri = assetUri;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._container.width;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
    }
  }
};
