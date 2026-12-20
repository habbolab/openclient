var ImageLoader = class ImageLoader extends EventDispatcher {
  constructor(loader, url) {
    super();
    this._loader = loader;
    this._url = url;
    this.load();
  }
  static {
    __name(this, "ImageLoader");
  }
  static createLoader(loader, url, onComplete) {
    let imageLoader = new ImageLoader(loader, url);
    imageLoader.addEventListener(FlashEvent.COMPLETE, onComplete);
    return imageLoader;
  }
  static async loadBitmapDataFromUrl(url) {
    return loadImageUrlAsBitmapData(url);
  }
  async load() {
    try {
      let imageUrlAsBitmapData = await loadImageUrlAsBitmapData(this._url);
      if (imageUrlAsBitmapData == null) throw new Error("IOError: Missing runtime image loader");
      this._loader.bitmapData = imageUrlAsBitmapData;
      this.dispatchEvent(new ImageLoaderEvent(FlashEvent.COMPLETE, this._loader, this._url));
    } catch (error) {
      let message = error instanceof Error ? error.message : String(error);
      this.dispatchEvent(new FlashErrorEvent(FlashErrorEvent.ERROR, false, false, message));
    }
  }
};
