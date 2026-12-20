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
  static createLoader(t, r, a) {
    let imageLoader = new ImageLoader(t, r);
    imageLoader.addEventListener(FlashEvent.COMPLETE, a);
    return imageLoader;
  }
  static async loadBitmapDataFromUrl(t) {
    return loadImageUrlAsBitmapData(t);
  }
  async load() {
    try {
      let imageUrlAsBitmapData = await loadImageUrlAsBitmapData(this._url);
      if (imageUrlAsBitmapData == null) throw new Error("IOError: Missing runtime image loader");
      this._loader.bitmapData = imageUrlAsBitmapData;
      this.dispatchEvent(new ImageLoaderEvent(FlashEvent.COMPLETE, this._loader, this._url));
    } catch (error) {
      let r = error instanceof Error ? error.message : String(error);
      this.dispatchEvent(new FlashErrorEvent(FlashErrorEvent.ERROR, false, false, r));
    }
  }
};
