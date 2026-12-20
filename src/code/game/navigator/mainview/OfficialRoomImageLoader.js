var OfficialRoomImageLoader = class {
  constructor(navigator, picRef, targetBitmapWindow) {
    this._navigator = navigator;
    this._picRef = picRef;
    this._targetBitmapWindow = targetBitmapWindow;
    let property = this._navigator?.getProperty("image.library.url") ?? "";
    this._url = `${property}${this._picRef}`;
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
    let urlRequest = new URLRequest(this._url);
    let assetFromFile = this._navigator.assets.loadAssetFromFile(this._picRef, urlRequest, "image/gif");
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onImageReady);
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onImageLoadError);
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
      let buttonImage = this._navigator.getButtonImage(this._picRef, "");
      if (buttonImage != null) {
        this._targetBitmapWindow.disposesBitmap = false;
        this._targetBitmapWindow.bitmap = buttonImage;
        this._targetBitmapWindow.width = buttonImage.width;
        this._targetBitmapWindow.height = buttonImage.height;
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
