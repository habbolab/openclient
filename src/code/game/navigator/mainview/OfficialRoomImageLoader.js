var OfficialRoomImageLoader = class {
  constructor(e, t, r) {
    this._navigator = e;
    this._picRef = t;
    this._targetBitmapWindow = r;
    let a = this._navigator?.getProperty("image.library.url") ?? "";
    this._url = `${a}${this._picRef}`;
  }
  static {
    __name(this, "OfficialRoomImageLoader");
  }
  _url;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  startLoad() {
    if (this._navigator == null) return;
    if (this._navigator.assets.hasAsset(this._picRef)) {
      this.setImage();
      return;
    }
    let e = new URLRequest(this._url);
    let t = this._navigator.assets.loadAssetFromFile(this._picRef, e, "image/gif");
    t.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onImageReady);
    t.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onImageLoadError);
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._targetBitmapWindow = null;
      this._navigator = null;
    }
  }
  onImageReady = __name((...e) => {
    if (!(this._disposed || e[0].target == null)) {
      this.setImage();
    }
  }, "onImageReady");
  setImage() {
    if (
      this._navigator != null &&
      !this._navigator.disposed &&
      this._targetBitmapWindow != null &&
      !this._targetBitmapWindow.disposed
    ) {
      let e = this._navigator.getButtonImage(this._picRef, "");
      if (e != null) {
        this._targetBitmapWindow.disposesBitmap = false;
        this._targetBitmapWindow.bitmap = e;
        this._targetBitmapWindow.width = e.width;
        this._targetBitmapWindow.height = e.height;
        this._targetBitmapWindow.visible = true;
      }
    }
    this.dispose();
  }
  onImageLoadError = __name((...e) => {
    let t = e[0];
    this.dispose();
  }, "onImageLoadError");
};
