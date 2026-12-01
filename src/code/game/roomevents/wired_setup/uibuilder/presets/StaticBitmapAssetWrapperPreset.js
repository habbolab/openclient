var StaticBitmapAssetWrapperPreset = class extends WiredUIPreset {
  static {
    __name(this, "StaticBitmapAssetWrapperPreset");
  }
  _container;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    this._container = this._presetManager.createLayout("static_bitmap_view");
    this._container.assetUri = e;
  }
  get window() {
    return this._container;
  }
  get assetUri() {
    return this._container.assetUri;
  }
  set assetUri(e) {
    this._container.assetUri = e;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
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
